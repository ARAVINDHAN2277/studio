
import { Timestamp } from 'firebase/firestore';

export interface Tournament {
  id: string;
  organizerId: string;
  name: string;
  sport: string;
  startDate: Timestamp;
  endDate: Timestamp;
  teams: number; // This is the max number of teams
  registeredTeams: number; // This is the current number of registered teams
  imageUrl: string;
  'data-ai-hint'?: string;
  schedule?: string;
  scheduleStatus?: 'pending' | 'approved';
}

export type RegistrationStatus = 'pending' | 'approved' | 'rejected';

export interface Team {
    id: string;
    tournamentId: string;
    managerId: string;
    teamName: string;
    managerName: string;
    managerEmail: string;
    players: { name: string; number: number }[];
    status: RegistrationStatus;
}

export interface Match {
  id: string;
  teamA: string;
  teamB: string;
  date: Timestamp;
  time: string;
  venue: string;
  status: 'Upcoming' | 'Live' | 'Finished';
  scoreA?: number;
  scoreB?: number;
}

export interface TeamStanding {
  rank: number;
  teamName: string;
  played: number;
  wins: number;
  losses: number;
  draws: number;
  points: number;
}

export interface LiveMatch {
  id: string;
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  time: string;
  sport: string;
}

export type UserRole = 'Organizer' | 'Team Manager' | 'Player' | 'Referee' | 'Spectator';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
  photoURL?: string | null;
}
