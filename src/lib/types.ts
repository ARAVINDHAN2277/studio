export interface Tournament {
  id: string;
  name: string;
  sport: string;
  date: string;
  teams: number;
  imageUrl: string;
  'data-ai-hint'?: string;
}

export interface Match {
  id: string;
  teamA: string;
  teamB: string;
  date: string;
  time: string;
  venue: string;
  status: 'Upcoming' | 'Live' | 'Finished';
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
