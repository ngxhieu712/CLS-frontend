import { http } from '@/shared/api/http';

export interface TeamStanding {
  rank: number;
  team: {
    _id: string;
    name: string;
    tag: string;
    logo?: string;
  };
  played: number;
  wins: number;
  losses: number;
  points: number;
  mapsWon: number;
  mapsLost: number;
  mapDiff: number;
}

export interface GroupStandingsResponse {
  groupId: string;
  standings: TeamStanding[];
}

/**
 * Lấy BXH của một bảng
 */
export const getGroupStandings = async (groupId: string): Promise<TeamStanding[]> => {
  const response = await http.get<TeamStanding[]>(`/standings/group/${groupId}`);
  return response.data;
};

/**
 * Lấy BXH tổng hợp của giải
 */
export const getTournamentStandings = async (tournamentId: string): Promise<TeamStanding[]> => {
  const response = await http.get<TeamStanding[]>(`/standings/tournament/${tournamentId}`);
  return response.data;
};

/**
 * Lấy các đội đi tiếp từ bảng
 */
export const getAdvancingTeams = async (groupId: string): Promise<TeamStanding[]> => {
  const response = await http.get<TeamStanding[]>(`/standings/group/${groupId}/advancing`);
  return response.data;
};
