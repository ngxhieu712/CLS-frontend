import { http } from '@/shared/api/http';
import type { Match } from '@/shared/types/esports.types';

export interface CreateMatchInput {
  round: string;
  group?: string;
  teamA?: string;
  teamB?: string;
  teamALabel?: string;
  teamBLabel?: string;
  scheduledAt?: string;
  format?: string;
  streamUrl?: string;
  nextMatch?: string;        // [DISABLED] Không dùng auto-populate playoff
  nextMatchSlot?: 'A' | 'B'; // [DISABLED] Không dùng auto-populate playoff
  referees?: Array<{
    referee: string;
    role: 'main' | 'assistant';
  }>;
}

export interface UpdateMatchInput {
  scheduledAt?: string;
  streamUrl?: string;
  teamALabel?: string;
  teamBLabel?: string;
}

export interface ConfirmMatchResultInput {
  winner: string;
  endType: 'normal' | 'forfeit' | 'withdrawn';
  reason?: string;
}

export interface ReopenMatchInput {
  reason: string;
}

export interface UpdateMatchStatusInput {
  status: 'live' | 'submitted';
}

export const adminMatchApi = {
  /**
   * Tạo trận đấu mới (admin)
   */
  create: (input: CreateMatchInput) =>
    http.post<Match>('/matches', input).then((r) => r.data),

  /**
   * Cập nhật trận đấu (admin)
   */
  update: (id: string, input: UpdateMatchInput) =>
    http.patch<Match>(`/matches/${id}`, input).then((r) => r.data),

  /**
   * Xóa trận đấu (admin)
   */
  delete: (id: string) =>
    http.delete(`/matches/${id}`).then((r) => r.data),

  /**
   * Xác nhận kết quả trận (admin)
   */
  confirmResult: (id: string, input: ConfirmMatchResultInput) =>
    http.post<Match>(`/matches/${id}/confirm`, input).then((r) => r.data),

  /**
   * Mở lại trận đã xác nhận (admin)
   */
  reopen: (id: string, input: ReopenMatchInput) =>
    http.post<Match>(`/matches/${id}/reopen`, input).then((r) => r.data),

  /**
   * Lấy nhật ký thay đổi kết quả
   */
  getLogs: (id: string) =>
    http.get<any[]>(`/matches/${id}/logs`).then((r) => r.data),

  /**
   * Cập nhật trạng thái trận đấu (referee/admin)
   */
  updateStatus: (id: string, input: UpdateMatchStatusInput) =>
    http.patch<Match>(`/matches/${id}/status`, input).then((r) => r.data),
};
