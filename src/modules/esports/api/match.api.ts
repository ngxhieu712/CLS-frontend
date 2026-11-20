import { http } from '@/shared/api/http';
import type { Match } from '@/shared/types/esports.types';

export interface ListMatchesParams {
  page?: number;
  limit?: number;
  status?: string;
  phase?: 'group' | 'playoff';
  groupId?: string;
  roundId?: string;
  teamId?: string;
}

export interface ListMatchesResponse {
  items: Match[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const matchApi = {
  /**
   * Lấy danh sách trận đấu với filter và pagination
   */
  list: (params?: ListMatchesParams) =>
    http.get<ListMatchesResponse>('/api/matches', { params }).then((r) => r.data),

  /**
   * Lấy chi tiết một trận đấu
   */
  getById: (id: string) =>
    http.get<Match>(`/api/matches/${id}`).then((r) => r.data),

  /**
   * Lấy chi tiết trận đấu kèm games
   */
  getWithGames: (id: string) =>
    http.get<Match>(`/api/matches/${id}/with-games`).then((r) => r.data),

  /**
   * Lấy lịch thi đấu của một team
   */
  getTeamSchedule: (teamId: string) =>
    http.get<Match[]>(`/api/matches/team/${teamId}/schedule`).then((r) => r.data),
};
