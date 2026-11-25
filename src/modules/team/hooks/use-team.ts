import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { teamApi } from '../api/team.api';

export const teamKeys = { 
  mine: ['team', 'mine'] as const, 
  players: ['team', 'players'] as const 
};

export const useMyTeam = () => useQuery({ queryKey: teamKeys.mine, queryFn: teamApi.getMine });

export const useUpdateMyTeam = () => {
  const queryClient = useQueryClient();
  return useMutation({ 
    mutationFn: teamApi.updateMine, 
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: teamKeys.mine }) 
  });
};

export const useUpdateMyRoster = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: teamApi.updateRoster,
    onSuccess: () => {
      toast.success('Đã cập nhật đội hình thành công!');
      void queryClient.invalidateQueries({ queryKey: teamKeys.mine });
    },
  });
};

// Old Player API hooks (deprecated)
export const useMyPlayers = () => useQuery({ queryKey: teamKeys.players, queryFn: teamApi.listPlayers });
export const useCreatePlayer = () => {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: teamApi.addPlayer, onSuccess: () => void queryClient.invalidateQueries({ queryKey: teamKeys.players }) });
};
export const useUpdatePlayer = () => {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: teamApi.updatePlayer, onSuccess: () => void queryClient.invalidateQueries({ queryKey: teamKeys.players }) });
};
export const useRemovePlayer = () => {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: teamApi.removePlayer, onSuccess: () => void queryClient.invalidateQueries({ queryKey: teamKeys.players }) });
};

export const useUploadTeamLogo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: teamApi.uploadLogo,
    onSuccess: () => {
      toast.success('Logo đã được tải lên!');
      void queryClient.invalidateQueries({ queryKey: teamKeys.mine });
    },
    onError: () => {
      toast.error('Tải logo thất bại. Vui lòng thử lại.');
    },
  });
};
