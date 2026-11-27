import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { refereeApi } from '../api/referee.api';

export const refereeKeys = {
  all: ['referee'] as const,
  myMatches: () => [...refereeKeys.all, 'my-matches'] as const,
};

/** Lấy các trận được phân công cho trọng tài hiện tại */
export const useMyMatches = () =>
  useQuery({
    queryKey: refereeKeys.myMatches(),
    queryFn: refereeApi.getMyMatches,
  });

// Confirm match mutation
export const useConfirmMatch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (matchId: string) => refereeApi.confirmMatch(matchId),
    onSuccess: () => {
      // Invalidate all matches
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      queryClient.invalidateQueries({ queryKey: refereeKeys.all });
      
      // ✅ Invalidate standings để BXH update sau khi confirm
      queryClient.invalidateQueries({ queryKey: ['standings'] });
    },
  });
};
