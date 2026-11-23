import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminMatchApi, type CreateMatchInput, type UpdateMatchInput, type ConfirmMatchResultInput, type ReopenMatchInput, type UpdateMatchStatusInput } from '../api/admin-match.api';
import { matchKeys } from './use-matches';
import { toast } from 'sonner';

/**
 * Hook tạo trận đấu mới (admin)
 */
export const useCreateMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMatchInput) => adminMatchApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: matchKeys.all });
      toast.success('Tạo trận đấu thành công');
    },
  });
};

/**
 * Hook cập nhật trận đấu (admin)
 */
export const useUpdateMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMatchInput }) =>
      adminMatchApi.update(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: matchKeys.all });
      queryClient.invalidateQueries({ queryKey: matchKeys.detail(id) });
      toast.success('Cập nhật trận đấu thành công');
    },
  });
};

/**
 * Hook xóa trận đấu (admin)
 */
export const useDeleteMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminMatchApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: matchKeys.all });
      toast.success('Xóa trận đấu thành công');
    },
  });
};

/**
 * Hook xác nhận kết quả trận (admin)
 */
export const useConfirmMatchResult = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ConfirmMatchResultInput }) =>
      adminMatchApi.confirmResult(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: matchKeys.all });
      queryClient.invalidateQueries({ queryKey: matchKeys.detail(id) });
      toast.success('Xác nhận kết quả thành công');
    },
  });
};

/**
 * Hook mở lại trận đã xác nhận (admin)
 */
export const useReopenMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReopenMatchInput }) =>
      adminMatchApi.reopen(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: matchKeys.all });
      queryClient.invalidateQueries({ queryKey: matchKeys.detail(id) });
      toast.success('Mở lại trận đấu thành công');
    },
  });
};

/**
 * Hook cập nhật trạng thái trận đấu (referee/admin)
 */
export const useUpdateMatchStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMatchStatusInput }) =>
      adminMatchApi.updateStatus(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: matchKeys.all });
      queryClient.invalidateQueries({ queryKey: matchKeys.detail(id) });
      toast.success('Cập nhật trạng thái thành công');
    },
  });
};
