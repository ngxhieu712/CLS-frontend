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
 * BE trả về array thẳng, không có pagination
 */
export const useMatches = (params?: ListMatchesParams) => {
  return useQuery({
    queryKey: matchKeys.list(params),
    queryFn: async () => {
      // BE trả về Match[], cần wrap để tương thích với pagination structure nếu có
      const items = await matchApi.list(params);
      return items;
    },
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
    queryKey: matchKeys.list({ status: 'live' }),
    queryFn: async () => {
      const matches = await matchApi.list({ status: 'live' });
      return matches[0] || null; // Trả về trận đầu tiên hoặc null
    },
    // Refetch mỗi 30s để cập nhật trận LIVE
    refetchInterval: 30000,
  });
};

/**
 * Hook để lấy các trận sắp diễn ra
 */
export const useUpcomingMatches = (limit = 10) => {
  return useQuery({
    queryKey: matchKeys.list({ status: 'scheduled' }),
    queryFn: async () => {
      const matches = await matchApi.list({ status: 'scheduled' });
      return matches.slice(0, limit); // Client-side limit
    },
  });
};

/**
 * Hook để lấy kết quả trận gần nhất
 */
export const useRecentResults = (limit = 5) => {
  return useQuery({
    queryKey: matchKeys.list({ status: 'confirmed' }),
    queryFn: async () => {
      const matches = await matchApi.list({ status: 'confirmed' });
      return matches.slice(0, limit); // Client-side limit
    },
  });
};
