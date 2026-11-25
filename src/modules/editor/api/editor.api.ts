import { http } from '@/shared/api/http';
import type { ConfirmedMatch, UpdateRecordingInput } from '../types/editor.types';

export const editorApi = {
  /**
   * List confirmed matches for recording management
   */
  listConfirmedMatches: () =>
    http.get<ConfirmedMatch[]>('/editor/matches/confirmed').then((r) => r.data),

  /**
   * Update recording (YouTube URLs + recordingStatus)
   */
  updateRecording: (matchId: string, input: UpdateRecordingInput) =>
    http.patch<ConfirmedMatch>(`/editor/matches/${matchId}/recording`, input).then((r) => r.data),
};
