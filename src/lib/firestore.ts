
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
} from 'firebase/firestore';
import { db } from './firebase';
import type { Tournament, UserProfile, TeamStanding, Match, UserRole, Team } from './types';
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

export async function getTournament(id: string): Promise<Tournament | null> {
    const docRef = doc(db, 'tournaments', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Tournament;
    }
    return null;
}


// Users
export async function addUserProfile(user: User, role: UserRole) {
    try {
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            role: role
        });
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
        const tournamentRef = doc(db, "tournaments", teamData.tournamentId);

        await runTransaction(db, async (transaction) => {
            const tournamentDoc = await transaction.get(tournamentRef);

            if (!tournamentDoc.exists()) {
                throw "Tournament does not exist!";
            }

            const tournament = tournamentDoc.data() as Tournament;

            if ((tournament.registeredTeams || 0) >= tournament.teams) {
                throw "This tournament is already full.";
            }

            // Add the new team
            const newTeamRef = doc(collection(db, "teams"));
            transaction.set(newTeamRef, teamData);

            // Increment the registered teams count using the atomic increment operator
            transaction.update(tournamentRef, {
                registeredTeams: increment(1)
            });
        });

        console.log("Team registered successfully for tournament: ", teamData.tournamentId);
        return true;

    } catch (e) {
        console.error("Error registering team: ", e);
        if (typeof e === 'string') {
          throw new Error(e);
        }
        throw new Error("Could not register team due to a server error.");
    }
}

export async function getRegisteredTeamForUser(tournamentId: string, userId: string): Promise<Team | null> {
    try {
        const q = query(
            collection(db, 'teams'),
            where('tournamentId', '==', tournamentId),
            where('managerId', '==', userId),
            limit(1)
        );
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const teamDoc = querySnapshot.docs[0];
            return { id: teamDoc.id, ...teamDoc.data() } as Team;
        }
        return null;
    } catch (error) {
        console.error("Error fetching registered team for user:", error);
        return null;
    }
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
