import { http } from '@/shared/api/http';

export interface StandingRow {
  teamId: string;
  teamName: string;
  teamTag: string;
  teamLogo?: string;
  rank: number;
  wins: number;
  losses: number;
  goalDiff: number;
  points: number;
  advance: boolean;
}

export interface GroupStandingsResponse {
  groupId: string;
  groupName: string;
  standings: StandingRow[];
}

export interface TournamentStandingsResponse {
  tournamentId: string;
  tournamentName: string;
  groups: {
    groupId: string;
    groupName: string;
    standings: StandingRow[];
  }[];
}

export interface TeamStats {
  teamId: string;
  teamName: string;
  totalMatches: number;
  wins: number;
  losses: number;
  winRate: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
}

export interface HeadToHeadResponse {
  teamA: {
    id: string;
    name: string;
    tag: string;
  };
  teamB: {
    id: string;
    name: string;
    tag: string;
  };
  matches: number;
  teamAWins: number;
  teamBWins: number;
  lastMeetings: Array<{
    matchId: string;
    date: string;
    winner: string;
    score: string;
  }>;
}

export const standingsApi = {
  /**
   * Lấy BXH của một bảng
   */
  getGroupStandings: (groupId: string) =>
    http.get<GroupStandingsResponse>(`/api/standings/group/${groupId}`).then((r) => r.data),

  /**
   * Lấy các đội đi tiếp từ bảng
   */
  getAdvancingTeams: (groupId: string) =>
    http.get<StandingRow[]>(`/api/standings/group/${groupId}/advancing`).then((r) => r.data),

  /**
   * Lấy BXH tổng hợp của giải
   */
  getTournamentStandings: (tournamentId: string) =>
    http.get<TournamentStandingsResponse>(`/api/standings/tournament/${tournamentId}`).then((r) => r.data),

  /**
   * Lấy thống kê của một team
   */
  getTeamStats: (teamId: string, tournamentId?: string) =>
    http.get<TeamStats>(`/api/standings/team/${teamId}`, {
      params: tournamentId ? { tournament: tournamentId } : undefined,
    }).then((r) => r.data),

  /**
   * Lấy head-to-head giữa 2 teams
   */
  getHeadToHead: (teamAId: string, teamBId: string) =>
    http.get<HeadToHeadResponse>(`/api/standings/head-to-head/${teamAId}/${teamBId}`).then((r) => r.data),
};
