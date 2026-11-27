import { http } from '@/shared/api/http';

export const refereeApi = {
  /** Lấy các trận được phân công cho trọng tài hiện tại */
  getMyMatches: () =>
    http.get<any[]>('/referees/my-matches').then((r) => r.data),

  /** Xác nhận kết quả trận (confirm trực tiếp) */
  confirmMatch: (matchId: string) =>
    http.post(`/referees/matches/${matchId}/confirm`).then((r) => r.data),
};
