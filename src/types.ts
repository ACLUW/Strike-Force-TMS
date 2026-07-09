export type MatchType = 'match' | 'training';

export interface RSVP {
  id: string;
  playerName: string;
  status: 'yes' | 'no';
  timestamp: string; // ISO string to track order of signups
}

export interface MatchScore {
  ourScore: number;
  opponentScore: number;
}

export interface Match {
  id: string;
  type: MatchType;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  location: string;
  playerLimit: number;
  opponent?: string;
  status: 'upcoming' | 'past';
  score?: MatchScore;
  rsvps: RSVP[];
  createdAt: string;
}

export interface TeamData {
  matches: Match[];
  managerPasscode: string;
}
