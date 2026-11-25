import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { editorApi } from '../api/editor.api';
import type { UpdateRecordingInput } from '../types/editor.types';

// Query key factory
export const editorKeys = {
  all: ['editor'] as const,
  confirmedMatches: () => [...editorKeys.all, 'confirmedMatches'] as const,
};

/**
 * List confirmed matches for recording management
 */
export const useConfirmedMatches = () =>
  useQuery({
    queryKey: editorKeys.confirmedMatches(),
    queryFn: editorApi.listConfirmedMatches,
  });

/**
 * Update recording (YouTube URLs + recordingStatus)
 */
export const useUpdateRecording = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ matchId, input }: { matchId: string; input: UpdateRecordingInput }) =>
      editorApi.updateRecording(matchId, input),
    onSuccess: () => {
      toast.success('Đã lưu bản ghi');
      void queryClient.invalidateQueries({ queryKey: editorKeys.confirmedMatches() });
    },
  });
};
