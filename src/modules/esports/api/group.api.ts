import { http } from '@/shared/api/http';
import type { Group, Team } from '@/shared/types/esports.types';

export interface ListGroupsParams {
  tournament?: string;
}

export const groupApi = {
  /**
   * Lấy danh sách các bảng đấu
   * BE trả về Group[] thẳng
   */
  list: (params?: ListGroupsParams) =>
    http.get<Group[]>('/api/groups', { params }).then((r) => r.data),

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
