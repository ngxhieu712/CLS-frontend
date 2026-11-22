import { useQuery } from '@tanstack/react-query';
import { groupApi, type ListGroupsParams } from '../api/group.api';

// Query keys factory
export const groupKeys = {
  all: ['groups'] as const,
  lists: () => [...groupKeys.all, 'list'] as const,
  list: (params?: ListGroupsParams) => [...groupKeys.lists(), params] as const,
  details: () => [...groupKeys.all, 'detail'] as const,
  detail: (id: string) => [...groupKeys.details(), id] as const,
  withTeams: (id: string) => [...groupKeys.detail(id), 'with-teams'] as const,
  teams: (id: string) => [...groupKeys.detail(id), 'teams'] as const,
};

/**
 * Hook để lấy danh sách các bảng đấu
 * BE trả về Group[] thẳng
 */
export const useGroups = (params?: ListGroupsParams) => {
  return useQuery({
    queryKey: groupKeys.list(params),
    queryFn: () => groupApi.list(params),
  });
};

/**
 * Hook để lấy chi tiết một bảng
 */
export const useGroup = (id: string) => {
  return useQuery({
    queryKey: groupKeys.detail(id),
    queryFn: () => groupApi.getById(id),
    enabled: !!id,
  });
};

/**
 * Hook để lấy bảng kèm teams
 */
export const useGroupWithTeams = (id: string) => {
  return useQuery({
    queryKey: groupKeys.withTeams(id),
    queryFn: () => groupApi.getWithTeams(id),
    enabled: !!id,
  });
};

/**
 * Hook để lấy danh sách teams trong bảng
 */
export const useGroupTeams = (id: string) => {
  return useQuery({
    queryKey: groupKeys.teams(id),
    queryFn: () => groupApi.getTeams(id),
    enabled: !!id,
  });
};
