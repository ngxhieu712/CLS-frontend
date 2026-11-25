import type { RecordingStatus, Team } from '@/shared/types/esports.types';

export interface ConfirmedMatch {
  _id: string;
  scheduledAt?: string;
  status: 'confirmed';
  streamUrl: string;
  teamALabel: string;
  teamBLabel: string;
  recordingStatus: RecordingStatus;
  fullMatchUrl: string;
  round: {
    _id: string;
    name: string;
    type: string;
  };
  group?: {
    _id: string;
    name: string;
  } | null;
  teamA: Team | null;
  teamB: Team | null;
  winner: { _id: string; name: string } | null;
  scoreA: number;
  scoreB: number;
}

export interface UpdateRecordingInput {
  fullMatchUrl?: string;
  recordingStatus?: RecordingStatus;
}
