import { useQuery } from '@tanstack/react-query';
import { tournamentApi, type ListTournamentsParams } from '../api/tournament.api';

// Query keys factory
export const tournamentKeys = {
  all: ['tournaments'] as const,
  active: () => [...tournamentKeys.all, 'active'] as const,
  lists: () => [...tournamentKeys.all, 'list'] as const,
  list: (params?: ListTournamentsParams) => [...tournamentKeys.lists(), params] as const,
  details: () => [...tournamentKeys.all, 'detail'] as const,
  detail: (id: string) => [...tournamentKeys.details(), id] as const,
};

/**
 * Hook để lấy giải đấu đang active (dùng cho public pages)
 */
export const useActiveTournament = () => {
  return useQuery({
    queryKey: tournamentKeys.active(),
    queryFn: () => tournamentApi.getActive(),
    // Cache lâu vì tournament info ít thay đổi
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook để lấy danh sách giải đấu (dùng cho admin)
 */
export const useTournaments = (params?: ListTournamentsParams) => {
  return useQuery({
    queryKey: tournamentKeys.list(params),
    queryFn: () => tournamentApi.list(params),
  });
};

/**
 * Hook để lấy chi tiết một giải đấu
 */
export const useTournament = (id: string) => {
  return useQuery({
    queryKey: tournamentKeys.detail(id),
    queryFn: () => tournamentApi.getById(id),
    enabled: !!id,
  });
};
