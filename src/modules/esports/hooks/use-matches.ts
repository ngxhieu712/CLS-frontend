import { useQuery } from '@tanstack/react-query';
import { matchApi, type ListMatchesParams } from '../api/match.api';

// Query keys factory
export const matchKeys = {
  all: ['matches'] as const,
  lists: () => [...matchKeys.all, 'list'] as const,
  list: (params?: ListMatchesParams) => [...matchKeys.lists(), params] as const,
  details: () => [...matchKeys.all, 'detail'] as const,
  detail: (id: string) => [...matchKeys.details(), id] as const,
  withGames: (id: string) => [...matchKeys.detail(id), 'with-games'] as const,
  teamSchedule: (teamId: string) => [...matchKeys.all, 'team-schedule', teamId] as const,
};

/**
 * Hook để lấy danh sách trận đấu với filter
 */
export const useMatches = (params?: ListMatchesParams) => {
  return useQuery({
    queryKey: matchKeys.list(params),
    queryFn: () => matchApi.list(params),
  });
};

/**
 * Hook để lấy chi tiết một trận đấu
 */
export const useMatch = (id: string) => {
  return useQuery({
    queryKey: matchKeys.detail(id),
    queryFn: () => matchApi.getById(id),
    enabled: !!id,
  });
};

/**
 * Hook để lấy chi tiết trận đấu kèm games
 */
export const useMatchWithGames = (id: string) => {
  return useQuery({
    queryKey: matchKeys.withGames(id),
    queryFn: () => matchApi.getWithGames(id),
    enabled: !!id,
  });
};

/**
 * Hook để lấy lịch thi đấu của một team
 */
export const useTeamSchedule = (teamId: string) => {
  return useQuery({
    queryKey: matchKeys.teamSchedule(teamId),
    queryFn: () => matchApi.getTeamSchedule(teamId),
    enabled: !!teamId,
  });
};

/**
 * Hook để lấy trận LIVE hiện tại
 */
export const useLiveMatch = () => {
  return useQuery({
    queryKey: matchKeys.list({ status: 'live', limit: 1 }),
    queryFn: () => matchApi.list({ status: 'live', limit: 1 }),
    // Refetch mỗi 30s để cập nhật trận LIVE
    refetchInterval: 30000,
  });
};

/**
 * Hook để lấy các trận sắp diễn ra
 */
export const useUpcomingMatches = (limit = 10) => {
  return useQuery({
    queryKey: matchKeys.list({ status: 'scheduled', limit }),
    queryFn: () => matchApi.list({ status: 'scheduled', limit }),
  });
};

/**
 * Hook để lấy kết quả trận gần nhất
 */
export const useRecentResults = (limit = 5) => {
  return useQuery({
    queryKey: matchKeys.list({ status: 'confirmed', limit }),
    queryFn: () => matchApi.list({ status: 'confirmed', limit }),
  });
};
