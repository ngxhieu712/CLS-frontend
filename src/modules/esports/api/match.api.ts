import { http } from '@/shared/api/http';
import type { Match } from '@/shared/types/esports.types';

export interface ListMatchesParams {
  round?: string;
  group?: string;
  team?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export const matchApi = {
  /**
   * Lấy danh sách trận đấu với filter
   * BE trả về Match[] thẳng, không có pagination
   */
  list: (params?: ListMatchesParams) =>
    http.get<Match[]>('/matches', { params }).then((r) => r.data),

  /**
   * Lấy chi tiết một trận đấu
   */
  getById: (id: string) =>
    http.get<Match>(`/matches/${id}`).then((r) => r.data),

  /**
   * Lấy chi tiết trận đấu kèm games
   */
  getWithGames: (id: string) =>
    http.get<Match & { games: any[] }>(`/matches/${id}/with-games`).then((r) => r.data),

  /**
   * Lấy lịch thi đấu của một team
   */
  getTeamSchedule: (teamId: string) =>
    http.get<Match[]>(`/matches/team/${teamId}/schedule`).then((r) => r.data),
};
