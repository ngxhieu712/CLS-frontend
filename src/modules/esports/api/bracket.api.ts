import { http } from '@/shared/api/http';

/** Một match trong bracket — dùng any để tránh circular với esports.types */
export interface BracketMatch {
  _id: string;
  position: number;
  status: string;
  scheduledAt?: string;
  teamALabel: string;
  teamBLabel: string;
  streamUrl?: string;
  teamA: { _id: string; name: string; tag: string; logo?: string } | null;
  teamB: { _id: string; name: string; tag: string; logo?: string } | null;
  winner: { _id: string; name: string; tag: string } | null;
  nextMatch: string | null;
  nextMatchSlot: 'A' | 'B' | null;
}

export interface BracketRound {
  _id: string;
  name: string;
  order: number;
  maxGames: number;
  matches: BracketMatch[];
}

export interface BracketData {
  rounds: BracketRound[];
}

export const bracketApi = {
  /**
   * Lấy cấu trúc bracket playoff của giải đấu active
   * GET /api/matches/bracket
   */
  get: () =>
    http.get<BracketData>('/matches/bracket').then((r) => r.data),
};
