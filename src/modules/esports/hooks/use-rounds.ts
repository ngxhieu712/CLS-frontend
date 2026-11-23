import { useQuery } from '@tanstack/react-query';
import { roundApi, type ListRoundsParams } from '../api/round.api';

export const roundKeys = {
  all: ['rounds'] as const,
  lists: () => [...roundKeys.all, 'list'] as const,
  list: (params?: ListRoundsParams) => [...roundKeys.lists(), params] as const,
  details: () => [...roundKeys.all, 'detail'] as const,
  detail: (id: string) => [...roundKeys.details(), id] as const,
};

/**
 * Hook lấy danh sách vòng đấu
 */
export const useRounds = (params?: ListRoundsParams) =>
  useQuery({
    queryKey: roundKeys.list(params),
    queryFn: () => roundApi.list(params),
  });

/**
 * Hook lấy chi tiết vòng đấu
 */
export const useRound = (id: string) =>
  useQuery({
    queryKey: roundKeys.detail(id),
    queryFn: () => roundApi.getById(id),
    enabled: !!id,
  });
