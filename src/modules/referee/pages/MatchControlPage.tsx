import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, CheckCircle, AlertCircle, CheckCircle as CheckIcon } from 'lucide-react';
import { toast } from 'sonner';
import { MatchStatusBadge } from '@/shared/components/status-badge';
import { TeamAvatar } from '@/shared/components/team-avatar';
import { LoadingState } from '@/shared/components/loading-state';
import { ErrorState } from '@/shared/components/error-state';
import { useMatch } from '@/modules/esports/hooks/use-matches';
import { useUpdateMatchStatus } from '@/modules/esports/hooks/use-admin-matches';
import { useGamesByMatch, useCreateGame, useDeleteGame } from '@/modules/esports/hooks/use-games';
import { useConfirmMatch } from '../hooks/use-referee';

export const MatchControlPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: match, isLoading: matchLoading, error: matchError } = useMatch(id!);
  const { data: gamesFromDB = [], isLoading: gamesLoading } = useGamesByMatch(id!);
  const updateStatusMutation = useUpdateMatchStatus();
  const createGameMutation = useCreateGame();
  const deleteGameMutation = useDeleteGame();
  const confirmMatchMutation = useConfirmMatch();

  const [started, setStarted] = useState(false);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (match) {
      setStarted(match.status === 'live' || match.status === 'submitted' || match.status === 'confirmed');
      setSubmitted(match.status === 'submitted' || match.status === 'confirmed');
    }
  }, [match]);

  if (matchLoading || gamesLoading) return <LoadingState />;
  if (matchError || !match) return <ErrorState error={matchError} />;

  const format = (typeof match.round === 'object' && match.round?.maxGames) ? `BO${match.round.maxGames}` : 'BO3';
  const maxGames = (typeof match.round === 'object' && match.round?.maxGames) ? match.round.maxGames : 3;
  const winsNeeded = Math.ceil(maxGames / 2);
  
  // Extract team IDs - support both populated and unpopulated
  const teamAId = typeof match.teamA === 'object' && match.teamA !== null
    ? match.teamA._id
    : typeof match.teamA === 'string' 
      ? match.teamA 
      : null;
    
  const teamBId = typeof match.teamB === 'object' && match.teamB !== null
    ? match.teamB._id
    : typeof match.teamB === 'string'
      ? match.teamB
      : null;
  
  // Check if match has teams assigned
  const hasTeams = teamAId && teamBId;
  
  // Calculate score from DB games
  console.log('[DEBUG] teamAId:', teamAId, typeof teamAId);
  console.log('[DEBUG] teamBId:', teamBId, typeof teamBId);
  console.log('[DEBUG] gamesFromDB:', gamesFromDB);
  if (gamesFromDB.length > 0) {
    console.log('[DEBUG] First game winner:', gamesFromDB[0].winner, typeof gamesFromDB[0].winner);
  }
  
  // Extract winner ID - support both populated and unpopulated
  const scoreA = gamesFromDB.filter(g => {
    const winnerId = typeof g.winner === 'object' && g.winner !== null
      ? (g.winner as any)._id
      : g.winner;
    return winnerId === teamAId;
  }).length;
  
  const scoreB = gamesFromDB.filter(g => {
    const winnerId = typeof g.winner === 'object' && g.winner !== null
      ? (g.winner as any)._id
      : g.winner;
    return winnerId === teamBId;
  }).length;
  
  console.log('[DEBUG] scoreA:', scoreA, 'scoreB:', scoreB);
  
  const matchOver = scoreA >= winsNeeded || scoreB >= winsNeeded;

  const addGame = async (winnerId: string | null) => {
    if (matchOver) return;
    if (!winnerId) {
      console.warn('Team ID not available:', { teamAId, teamBId, match });
      toast.error('Trận chưa có đội thi đấu. Vui lòng liên hệ admin.');
      return;
    }
    
    const gameNumber = gamesFromDB.length + 1;
    
    // Validate không vượt maxGames
    if (gameNumber > maxGames) {
      toast.error(`Trận ${format} chỉ có tối đa ${maxGames} ván`);
      return;
    }
    
    try {
      await createGameMutation.mutateAsync({
        match: match._id,
        gameNumber,
        winner: winnerId,
      });
      
      const winnerName = winnerId === teamAId
        ? (match.teamA?.name || match.teamALabel) 
        : (match.teamB?.name || match.teamBLabel);
      toast.success(`Ván ${gameNumber}: ${winnerName} thắng`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Không thể lưu kết quả ván');
    }
  };

  const removeLastGame = async () => {
    if (gamesFromDB.length === 0) return;
    
    const lastGame = gamesFromDB[gamesFromDB.length - 1];
    
    try {
      await deleteGameMutation.mutateAsync(lastGame._id);
      toast.success('Đã hủy ván vừa nhập');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Không thể xóa ván');
    }
  };

  const confirmResult = async () => {
    if (!matchOver) {
      toast.error('Chưa có đội nào thắng đủ ván');
      return;
    }
    
    // Validate có đủ games trong DB
    if (gamesFromDB.length < winsNeeded) {
      toast.error(`Cần ít nhất ${winsNeeded} ván để hoàn tất trận ${format}`);
      return;
    }
    
    try {
      await confirmMatchMutation.mutateAsync(match._id);
      setSubmitted(true);
      toast.success('Đã xác nhận kết quả trận đấu');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xác nhận kết quả thất bại');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/referee/dashboard" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-amber-400 transition-colors">
        <ArrowLeft className="size-4" /> Dashboard trọng tài
      </Link>

      {/* Match header */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-semibold text-muted-foreground">
            {typeof match.round === 'object' ? match.round?.name : 'Vòng đấu'} · {format}
          </p>
          <MatchStatusBadge status={match.status} />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-1 flex-col items-center gap-2 text-center">
            <TeamAvatar 
              name={match.teamA?.name || match.teamALabel || 'TBD'} 
              tag={match.teamA?.tag ?? '?'} 
              logoUrl={(match.teamA as any)?.logo}
              size="lg" 
            />
            <p className="font-bold text-foreground">{match.teamA?.name || match.teamALabel || 'TBD'}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-3">
              <span className="text-4xl font-black text-amber-400 tabular-nums">{scoreA}</span>
              <span className="text-2xl text-muted-foreground">:</span>
              <span className="text-4xl font-black text-amber-400 tabular-nums">{scoreB}</span>
            </div>
            <p className="text-xs text-muted-foreground">{maxGames} ván tối đa · thắng {winsNeeded}</p>
          </div>
          <div className="flex flex-1 flex-col items-center gap-2 text-center">
            <TeamAvatar 
              name={match.teamB?.name || match.teamBLabel || 'TBD'} 
              tag={match.teamB?.tag ?? '?'} 
              logoUrl={(match.teamB as any)?.logo}
              size="lg" 
            />
            <p className="font-bold text-foreground">{match.teamB?.name || match.teamBLabel || 'TBD'}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      {!submitted && (
        <>
          {!hasTeams ? (
            <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-4">
              <AlertCircle className="size-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-400">Trận chưa có đội thi đấu</p>
                <p className="text-xs text-muted-foreground">
                  {match.teamALabel && match.teamBLabel 
                    ? `Chờ xác định: ${match.teamALabel} vs ${match.teamBLabel}` 
                    : 'Vui lòng liên hệ admin để gán đội cho trận này.'}
                </p>
              </div>
            </div>
          ) : !started ? (
            <button
              onClick={async () => {
                try {
                  await updateStatusMutation.mutateAsync({
                    id: match._id,
                    input: { status: 'live' }
                  });
                  setStarted(true);
                } catch (error: any) {
                  toast.error(error.response?.data?.message || 'Không thể bắt đầu trận');
                }
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-bold text-black hover:opacity-90 cursor-pointer"
              disabled={updateStatusMutation.isPending}
            >
              <Play className="size-4" /> {updateStatusMutation.isPending ? 'Đang xử lý...' : 'Bắt đầu trận'}
            </button>
          ) : (
            <div className="space-y-4">
              {/* Record game */}
              {!matchOver && gamesFromDB.length < maxGames ? (
                <div className="rounded-xl border border-border bg-card p-5">
                  <p className="mb-4 text-sm font-semibold text-foreground">Ván {gamesFromDB.length + 1} — Đội nào thắng?</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => addGame(teamAId)}
                      disabled={createGameMutation.isPending}
                      className="rounded-xl border border-amber-500/30 bg-amber-500/10 py-3 text-sm font-bold text-amber-400 hover:bg-amber-500/20 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {match.teamA?.name || match.teamALabel || 'Team A'}
                    </button>
                    <button
                      onClick={() => addGame(teamBId)}
                      disabled={createGameMutation.isPending}
                      className="rounded-xl border border-blue-500/30 bg-blue-500/10 py-3 text-sm font-bold text-blue-400 hover:bg-blue-500/20 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {match.teamB?.name || match.teamBLabel || 'Team B'}
                    </button>
                  </div>
                  {gamesFromDB.length > 0 && (
                    <button 
                      onClick={removeLastGame} 
                      disabled={deleteGameMutation.isPending}
                      className="mt-2 text-xs text-muted-foreground hover:text-red-400 cursor-pointer transition-colors disabled:opacity-50"
                    >
                      ← Huỷ ván vừa nhập
                    </button>
                  )}
                </div>
              ) : matchOver ? (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-4 py-3">
                  <CheckCircle className="size-4 text-emerald-400" />
                  <p className="text-sm font-semibold text-emerald-400">
                    {scoreA >= winsNeeded 
                      ? (match.teamA?.name || match.teamALabel) 
                      : (match.teamB?.name || match.teamBLabel)} thắng trận!
                  </p>
                </div>
              ) : gamesFromDB.length >= maxGames ? (
                <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3">
                  <AlertCircle className="size-4 text-amber-400" />
                  <p className="text-sm font-semibold text-amber-400">
                    Đã đủ {maxGames} ván nhưng chưa có đội thắng. Kiểm tra lại kết quả!
                  </p>
                </div>
              ) : null}

              {/* Game log */}
              {gamesFromDB.length > 0 && (
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="mb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Kết quả từng ván</p>
                  <div className="space-y-2">
                    {gamesFromDB.map(g => {
                      // Extract winner ID - support both populated and unpopulated
                      const winnerId = typeof g.winner === 'object' && g.winner !== null
                        ? (g.winner as any)._id
                        : g.winner;
                      const winnerName = winnerId === teamAId
                        ? (match.teamA?.name || match.teamALabel) 
                        : (match.teamB?.name || match.teamBLabel);
                      return (
                        <div key={g._id} className="flex items-center gap-3 rounded-lg bg-muted/30 px-3 py-2">
                          <span className="text-xs text-muted-foreground">Ván {g.gameNumber}</span>
                          <span className="text-sm font-medium text-foreground">{winnerName} thắng</span>
                          {!submitted && (
                            <span className="ml-auto text-xs text-amber-500">Đã lưu</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Note */}
              <div>
                <label className="mb-1.5 block text-xs text-muted-foreground">Ghi chú (xử thua, bỏ cuộc, sự cố...)</label>
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  rows={2}
                  placeholder="Không bắt buộc..."
                  className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:border-amber-500/50 focus:outline-none"
                />
              </div>

              {/* Confirm */}
              <button
                onClick={confirmResult}
                disabled={!matchOver || confirmMatchMutation.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <CheckIcon className="size-4" /> 
                {confirmMatchMutation.isPending ? 'Đang xác nhận...' : 'Xác nhận kết quả'}
              </button>
            </div>
          )}
        </>
      )}

      {/* Confirmed */}
      {submitted && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-4 py-4">
          <CheckCircle className="size-5 text-emerald-400 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-emerald-400">Đã xác nhận kết quả</p>
            <p className="text-xs text-muted-foreground">Trận đấu đã kết thúc. Kết quả đã được ghi nhận.</p>
          </div>
        </div>
      )}
    </div>
  );
};
