export type TeamProfileStatus = 'pending' | 'approved' | 'rejected';
export type PlayerStatus = 'starter' | 'substitute';
export type PlayerRole = 'Top' | 'Jungle' | 'Mid' | 'ADC' | 'Support';

export interface PlayerInfo {
  gameId: string;
  fullName: string;
  role: PlayerRole;
  captain: boolean;
}

export interface ManagedTeam {
  _id: string;
  name: string;
  tag: string;
  logo: string;
  description: string;
  organization: string;
  contactEmail: string;
  contactPhone: string;
  profileStatus: TeamProfileStatus;
  rejectReason: string;
  roster: PlayerInfo[];
}

export interface TeamInput {
  name?: string;
  tag?: string;
  logo?: string;
  description?: string;
  organization?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface UpdateRosterInput {
  roster: PlayerInfo[];
}

// Old Player API types (deprecated)
export interface TeamPlayer {
  _id: string;
  nickname: string;
  fullName?: string;
  avatar: string;
  position?: string;
  inGameId?: string;
  status: PlayerStatus;
  team: string;
}

export interface PlayerInput {
  nickname: string;
  fullName?: string;
  avatar?: string;
  position?: string;
  inGameId?: string;
  status?: PlayerStatus;
}
