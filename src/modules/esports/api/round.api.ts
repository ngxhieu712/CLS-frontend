import { http } from '@/shared/api/http';

export interface Round {
  _id: string;
  name: string;
  type: 'group' | 'knockout';
  order: number;
  maxGames: number;
  tournament: string;
}

export interface ListRoundsParams {
  tournament?: string;
  type?: 'group' | 'knockout';
}

export const roundApi = {
  /**
   * Lấy danh sách vòng đấu
   */
  list: (params?: ListRoundsParams) =>
    http.get<Round[]>('/rounds', { params }).then((r) => r.data),

  /**
   * Lấy chi tiết vòng đấu
   */
  getById: (id: string) =>
    http.get<Round>(`/rounds/${id}`).then((r) => r.data),
};
