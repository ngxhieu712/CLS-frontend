import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gameApi, type CreateGameInput } from '../api/game.api';

// Query keys
export const gameKeys = {
  all: ['games'] as const,
  byMatch: (matchId: string) => [...gameKeys.all, 'match', matchId] as const,
  score: (matchId: string) => [...gameKeys.all, 'score', matchId] as const,
  complete: (matchId: string) => [...gameKeys.all, 'complete', matchId] as const,
};

// Get games by match
export const useGamesByMatch = (matchId: string) => {
  return useQuery({
    queryKey: gameKeys.byMatch(matchId),
    queryFn: () => gameApi.getByMatch(matchId),
    enabled: !!matchId,
  });
};

// Get match score
export const useMatchScore = (matchId: string) => {
  return useQuery({
    queryKey: gameKeys.score(matchId),
    queryFn: () => gameApi.getScore(matchId),
    enabled: !!matchId,
  });
};

// Check if match is complete
export const useMatchComplete = (matchId: string) => {
  return useQuery({
    queryKey: gameKeys.complete(matchId),
    queryFn: () => gameApi.checkComplete(matchId),
    enabled: !!matchId,
  });
};

// Create game mutation
export const useCreateGame = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateGameInput) => gameApi.create(input),
    onSuccess: (_, variables) => {
      // Invalidate all game-related queries for this match
      queryClient.invalidateQueries({ queryKey: gameKeys.byMatch(variables.match) });
      queryClient.invalidateQueries({ queryKey: gameKeys.score(variables.match) });
      queryClient.invalidateQueries({ queryKey: gameKeys.complete(variables.match) });
      
      // Also invalidate match data
      queryClient.invalidateQueries({ queryKey: ['matches', variables.match] });
      
      // ✅ Invalidate standings để BXH update realtime
      queryClient.invalidateQueries({ queryKey: ['standings'] });
    },
  });
};

// Delete game mutation
export const useDeleteGame = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => gameApi.delete(id),
    onSuccess: () => {
      // Invalidate all game queries - we don't know which match it belonged to
      queryClient.invalidateQueries({ queryKey: gameKeys.all });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      
      // ✅ Invalidate standings để BXH update realtime
      queryClient.invalidateQueries({ queryKey: ['standings'] });
    },
  });
};
