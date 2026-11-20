import { http } from '@/shared/api/http';
import type { Group, Team } from '@/shared/types/esports.types';

export interface ListGroupsParams {
  page?: number;
  limit?: number;
  tournamentId?: string;
}

export interface ListGroupsResponse {
  items: Group[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const groupApi = {
  /**
   * Lấy danh sách các bảng đấu
   */
  list: (params?: ListGroupsParams) =>
    http.get<ListGroupsResponse>('/api/groups', { params }).then((r) => r.data),

  /**
   * Lấy chi tiết một bảng
   */
  getById: (id: string) =>
    http.get<Group>(`/api/groups/${id}`).then((r) => r.data),

  /**
   * Lấy bảng kèm danh sách teams
   */
  getWithTeams: (id: string) =>
    http.get<Group>(`/api/groups/${id}/with-teams`).then((r) => r.data),

  /**
   * Lấy danh sách teams trong bảng
   */
  getTeams: (id: string) =>
    http.get<Team[]>(`/api/groups/${id}/teams`).then((r) => r.data),
};
