import { useQuery } from '@tanstack/react-query';
import { standingsApi } from '../api/standings.api';

// Query keys factory
export const standingsKeys = {
  all: ['standings'] as const,
  groupStandings: (groupId: string) => [...standingsKeys.all, 'group', groupId] as const,
  advancingTeams: (groupId: string) => [...standingsKeys.all, 'advancing', groupId] as const,
  tournamentStandings: (tournamentId: string) => [...standingsKeys.all, 'tournament', tournamentId] as const,
  teamStats: (teamId: string, tournamentId?: string) => 
    [...standingsKeys.all, 'team-stats', teamId, tournamentId] as const,
  headToHead: (teamAId: string, teamBId: string) => 
    [...standingsKeys.all, 'head-to-head', teamAId, teamBId] as const,
};

/**
 * Hook để lấy BXH của một bảng
 */
export const useGroupStandings = (groupId: string) => {
  return useQuery({
    queryKey: standingsKeys.groupStandings(groupId),
    queryFn: () => standingsApi.getGroupStandings(groupId),
    enabled: !!groupId,
  });
};

/**
 * Hook để lấy các đội đi tiếp từ bảng
 */
export const useAdvancingTeams = (groupId: string) => {
  return useQuery({
    queryKey: standingsKeys.advancingTeams(groupId),
    queryFn: () => standingsApi.getAdvancingTeams(groupId),
    enabled: !!groupId,
  });
};

/**
 * Hook để lấy BXH tổng hợp của giải
 */
export const useTournamentStandings = (tournamentId: string) => {
  return useQuery({
    queryKey: standingsKeys.tournamentStandings(tournamentId),
    queryFn: () => standingsApi.getTournamentStandings(tournamentId),
    enabled: !!tournamentId,
  });
};

/**
 * Hook để lấy thống kê của một team
 */
export const useTeamStats = (teamId: string, tournamentId?: string) => {
  return useQuery({
    queryKey: standingsKeys.teamStats(teamId, tournamentId),
    queryFn: () => standingsApi.getTeamStats(teamId, tournamentId),
    enabled: !!teamId,
  });
};

/**
 * Hook để lấy head-to-head giữa 2 teams
 */
export const useHeadToHead = (teamAId: string, teamBId: string) => {
  return useQuery({
    queryKey: standingsKeys.headToHead(teamAId, teamBId),
    queryFn: () => standingsApi.getHeadToHead(teamAId, teamBId),
    enabled: !!teamAId && !!teamBId,
  });
};
