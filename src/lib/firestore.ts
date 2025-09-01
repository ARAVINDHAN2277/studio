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
} from 'firebase/firestore';
import { db } from './firebase';
import type { Tournament, UserProfile, TeamStanding, Match, UserRole } from './types';
import { User } from 'firebase/auth';

// Tournaments
export async function addTournament(tournamentData: Omit<Tournament, 'id' | 'imageUrl' | 'data-ai-hint'> & { startDate: Date, endDate: Date }) {
  try {
    const docRef = await addDoc(collection(db, 'tournaments'), {
      ...tournamentData,
      startDate: Timestamp.fromDate(tournamentData.startDate),
      endDate: Timestamp.fromDate(tournamentData.endDate),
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

export async function getTournaments(): Promise<Tournament[]> {
    const querySnapshot = await getDocs(collection(db, "tournaments"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tournament));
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
export async function registerTeam(teamData: any) {
    try {
        const docRef = await addDoc(collection(db, "teams"), teamData);
        console.log("Team registered with ID: ", docRef.id);
        return docRef.id;
    } catch (e) {
        console.error("Error registering team: ", e);
        throw new Error("Could not register team");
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
