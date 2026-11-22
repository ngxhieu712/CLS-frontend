import { useQuery } from '@tanstack/react-query';
import * as standingsApi from '../api/standings.api';

// Query keys
export const standingsKeys = {
  all: ['standings'] as const,
  group: (groupId: string) => [...standingsKeys.all, 'group', groupId] as const,
  tournament: (tournamentId: string) => [...standingsKeys.all, 'tournament', tournamentId] as const,
  advancing: (groupId: string) => [...standingsKeys.all, 'advancing', groupId] as const,
};

/**
 * Hook: Lấy BXH của một bảng
 */
export const useGroupStandings = (groupId: string) => {
  return useQuery({
    queryKey: standingsKeys.group(groupId),
    queryFn: () => standingsApi.getGroupStandings(groupId),
    enabled: !!groupId,
  });
};

/**
 * Hook: Lấy BXH tổng hợp của giải
 */
export const useTournamentStandings = (tournamentId: string) => {
  return useQuery({
    queryKey: standingsKeys.tournament(tournamentId),
    queryFn: () => standingsApi.getTournamentStandings(tournamentId),
    enabled: !!tournamentId,
  });
};

/**
 * Hook: Lấy các đội đi tiếp từ bảng
 */
export const useAdvancingTeams = (groupId: string) => {
  return useQuery({
    queryKey: standingsKeys.advancing(groupId),
    queryFn: () => standingsApi.getAdvancingTeams(groupId),
    enabled: !!groupId,
  });
};
