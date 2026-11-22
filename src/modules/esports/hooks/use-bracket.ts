import { useQuery } from '@tanstack/react-query';
import { bracketApi, type BracketData, type BracketMatch, type BracketRound } from '../api/bracket.api';

export const bracketKeys = {
  all: ['bracket'] as const,
  active: () => [...bracketKeys.all, 'active'] as const,
};

/** Hook lấy toàn bộ bracket playoff */
export const useBracket = () =>
  useQuery({
    queryKey: bracketKeys.active(),
    queryFn: bracketApi.get,
    staleTime: 60_000, // 1 phút
  });

/**
 * Utility: map BracketData → { qf, sf, gf } theo thứ tự round.order
 * round.order thấp nhất = QF (nhiều match nhất), cao nhất = GF
 */
export function parseBracketRounds(data: BracketData): {
  qf: BracketMatch[];
  sf: BracketMatch[];
  gf: BracketMatch[];
  rounds: BracketRound[];
} {
  const rounds = [...data.rounds].sort((a, b) => a.order - b.order);

  const qf = rounds[0]?.matches ?? [];
  const sf = rounds[1]?.matches ?? [];
  const gf = rounds[2]?.matches ?? [];

  return { qf, sf, gf, rounds };
}

export type { BracketData, BracketMatch, BracketRound };
