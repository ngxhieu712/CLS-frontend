import { http } from '@/shared/api/http';

export interface Game {
  _id: string;
  match: string;
  gameNumber: number;
  winner: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGameInput {
  match: string;
  gameNumber: number;
  winner: string;
}

export interface MatchScore {
  teamAScore: number;
  teamBScore: number;
  totalGames: number;
}

export const gameApi = {
  // Public endpoints
  getByMatch: (matchId: string) =>
    http.get<Game[]>(`/games/match/${matchId}`).then((r) => r.data),

  getScore: (matchId: string) =>
    http.get<MatchScore>(`/games/match/${matchId}/score`).then((r) => r.data),

  checkComplete: (matchId: string) =>
    http.get<{ isComplete: boolean; winner: string | null }>(`/games/match/${matchId}/check-complete`).then((r) => r.data),

  // Referee/Admin endpoints
  create: (input: CreateGameInput) =>
    http.post<Game>('/games', input).then((r) => r.data),

  delete: (id: string) =>
    http.delete(`/games/${id}`).then((r) => r.data),
};
