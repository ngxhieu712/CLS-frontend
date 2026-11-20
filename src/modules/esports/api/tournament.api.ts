import { http } from '@/shared/api/http';
import type { Tournament } from '@/shared/types/esports.types';

export interface ListTournamentsParams {
  page?: number;
  limit?: number;
  status?: string;
}

export interface ListTournamentsResponse {
  items: Tournament[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const tournamentApi = {
  /**
   * Lấy giải đấu đang active (cho public)
   */
  getActive: () =>
    http.get<Tournament>('/api/tournaments/active').then((r) => r.data),

  /**
   * Lấy danh sách giải đấu (admin)
   */
  list: (params?: ListTournamentsParams) =>
    http.get<ListTournamentsResponse>('/api/tournaments', { params }).then((r) => r.data),

  /**
   * Lấy chi tiết một giải đấu
   */
  getById: (id: string) =>
    http.get<Tournament>(`/api/tournaments/${id}`).then((r) => r.data),
};
