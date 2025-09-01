
import {
  addDoc,
  collection,
  doc,
  getDocs,
  setDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  onSnapshot,
  Unsubscribe,
  getDoc,
  runTransaction,
  increment,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Tournament, UserProfile, TeamStanding, Match, UserRole, Team, RegistrationStatus } from './types';
import { User } from 'firebase/auth';

// Tournaments
export async function addTournament(tournamentData: Omit<Tournament, 'id' | 'imageUrl' | 'data-ai-hint' | 'registeredTeams'> & { startDate: Date, endDate: Date }) {
  try {
    const docRef = await addDoc(collection(db, 'tournaments'), {
      ...tournamentData,
      startDate: Timestamp.fromDate(tournamentData.startDate),
      endDate: Timestamp.fromDate(tournamentData.endDate),
      registeredTeams: 0, // Initialize registered teams to 0
      // Add a placeholder image for now
      imageUrl: `https://picsum.photos/600/400?random=${Math.floor(Math.random() * 100)}`,
      'data-ai-hint': `${tournamentData.sport} tournament`,
    });
    console.log('Tournament added with ID: ', docRef.id);
    return docRef.id;
  } catch (e) {
    console.error('Error adding tournament: ', e);
    throw new Error('Could not add tournament');
  }
}

export function getTournaments(callback: (data: Tournament[]) => void): Unsubscribe {
    const q = query(collection(db, "tournaments"), orderBy("startDate", "desc"));
    return onSnapshot(q, (querySnapshot) => {
        const tournaments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tournament));
        callback(tournaments);
    });
}

export function getTournament(tournamentId: string, callback: (data: Tournament | null) => void): Unsubscribe {
    const docRef = doc(db, 'tournaments', tournamentId);
    return onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            callback({ id: docSnap.id, ...docSnap.data() } as Tournament);
        } else {
            callback(null);
        }
    });
}

export async function getTournamentOnce(id: string): Promise<Tournament | null> {
    const docRef = doc(db, 'tournaments', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Tournament;
    }
    return null;
}

export async function updateTournamentSchedule(tournamentId: string, schedule: string, status: 'pending' | 'approved') {
    const tournamentRef = doc(db, 'tournaments', tournamentId);
    try {
        await updateDoc(tournamentRef, {
            schedule: schedule,
            scheduleStatus: status,
        });
        console.log(`Schedule for tournament ${tournamentId} has been updated.`);
    } catch (e) {
        console.error('Error updating tournament schedule: ', e);
        throw new Error('Could not update schedule');
    }
}


// Users
export async function addUserProfile(user: User, role: UserRole, displayName: string | null) {
    try {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            // If user logs in with Google after creating an email/password account
            await updateDoc(userDocRef, {
                displayName: displayName || user.displayName,
                photoURL: user.photoURL,
            });
        } else {
             await setDoc(userDocRef, {
                uid: user.uid,
                email: user.email,
                displayName: displayName || user.displayName,
                photoURL: user.photoURL,
                role: role
            });
        }
       
    } catch (e) {
        console.error("Error adding user profile: ", e);
    }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
    try {
        const userDoc = await getDoc(doc(db, "users", uid));
        if (userDoc.exists()) {
            return userDoc.data() as UserProfile;
        }
        return null;
    } catch (e) {
        console.error("Error getting user profile: ", e);
        return null;
    }
}


// Teams
export async function registerTeam(teamData: Omit<Team, 'id'>) {
    try {
        await runTransaction(db, async (transaction) => {
            const tournamentRef = doc(db, 'tournaments', teamData.tournamentId);
            const tournamentDoc = await transaction.get(tournamentRef);

            if (!tournamentDoc.exists()) {
                throw "Tournament does not exist!";
            }
            
            const tournament = tournamentDoc.data() as Tournament;
            if ((tournament.registeredTeams || 0) >= tournament.teams) {
                throw "This tournament is already full.";
            }

            const newTeamRef = doc(collection(db, "teams"));
            transaction.set(newTeamRef, teamData);
        });

        console.log("Team registration submitted for tournament: ", teamData.tournamentId);
        return true;

    } catch (e) {
        console.error("Error registering team: ", e);
        if (typeof e === 'string') {
          throw new Error(e);
        }
        throw new Error("Could not register team due to a server error.");
    }
}

export function getRegisteredTeamForUser(tournamentId: string, userId: string, callback?: (team: Team | null) => void): Unsubscribe {
    const q = query(
        collection(db, 'teams'),
        where('tournamentId', '==', tournamentId),
        where('managerId', '==', userId),
        limit(1)
    );
    return onSnapshot(q, (querySnapshot) => {
        if (callback) {
            if (!querySnapshot.empty) {
                const teamDoc = querySnapshot.docs[0];
                callback({ id: teamDoc.id, ...teamDoc.data() } as Team);
            } else {
                callback(null);
            }
        }
    });
}


export function getPendingRegistrations(tournamentId: string, callback: (teams: Team[]) => void): Unsubscribe {
    const q = query(
        collection(db, 'teams'),
        where('tournamentId', '==', tournamentId),
        where('status', '==', 'pending')
    );

    return onSnapshot(q, (querySnapshot) => {
        const teams = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Team));
        callback(teams);
    });
}

export async function updateTeamRegistrationStatus(teamId: string, tournamentId: string, newStatus: 'approved' | 'rejected'): Promise<void> {
    const teamRef = doc(db, "teams", teamId);
    const tournamentRef = doc(db, "tournaments", tournamentId);

    if (newStatus === 'approved') {
        try {
            await runTransaction(db, async (transaction) => {
                const tournamentDoc = await transaction.get(tournamentRef);
                if (!tournamentDoc.exists()) {
                    throw "Tournament does not exist!";
                }

                const tournament = tournamentDoc.data() as Tournament;
                if ((tournament.registeredTeams || 0) >= tournament.teams) {
                    throw "This tournament is already full.";
                }

                transaction.update(teamRef, { status: 'approved' });
                transaction.update(tournamentRef, { registeredTeams: increment(1) });
            });
            console.log(`Team ${teamId} approved.`);
        } catch (e) {
            console.error("Error approving team: ", e);
            throw new Error(typeof e === 'string' ? e : "Could not approve team.");
        }
    } else { // newStatus is 'rejected'
        await updateDoc(teamRef, { status: 'rejected' });
        console.log(`Team ${teamId} rejected.`);
    }
}

export function getApprovedTeams(tournamentId: string, callback: (teams: Team[]) => void): Unsubscribe {
    const q = query(
        collection(db, 'teams'),
        where('tournamentId', '==', tournamentId),
        where('status', '==', 'approved')
    );

    return onSnapshot(q, (querySnapshot) => {
        const teams = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Team));
        callback(teams);
    }, (error) => {
        console.error("Error in getApprovedTeams listener: ", error);
    });
}


// Leaderboard
export function getLeaderboard(callback: (data: TeamStanding[]) => void): Unsubscribe {
    const q = query(collection(db, "leaderboard"), orderBy("rank"));
    return onSnapshot(q, (querySnapshot) => {
        const leaderboard = querySnapshot.docs.map(doc => doc.data() as TeamStanding);
        callback(leaderboard);
    });
}

// Matches / Schedule
export function getMatches(callback: (data: Match[]) => void): Unsubscribe {
    const q = query(collection(db, "matches"), orderBy("date"));
    return onSnapshot(q, (querySnapshot) => {
        const matches = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Match));
        callback(matches);
    });
}

// Live Scores
export function getLiveMatches(callback: (data: Match[]) => void): Unsubscribe {
    const q = query(collection(db, "matches"), where("status", "==", "Live"));
    return onSnapshot(q, (querySnapshot) => {
        const liveMatches = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Match));
        callback(liveMatches);
    });
}
