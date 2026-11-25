import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Clock, Trophy, AlertCircle } from 'lucide-react';
import { useMatchWithGames } from '@/modules/esports';
import { useSocket } from '@/shared/contexts/SocketContext';
import { LoadingState } from '@/shared/components/loading-state';
import { MatchStatusBadge } from '@/shared/components/status-badge';
import { YouTubeEmbed } from '@/shared/components/youtube-embed';

// Logo lớn không viền — dùng cho VS panel
function MatchTeamLogo({ name, tag, logoUrl }: { name: string; tag: string; logoUrl?: string }) {
  const [err, setErr] = useState(false);
  return (
    <div
      className="flex items-center justify-center rounded-2xl overflow-hidden"
      style={{ width: 96, height: 96, borderRadius: '50%', background: '#1a2035', border: '2px solid rgba(255,255,255,0.18)', boxShadow: '0 4px 16px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
    >
      {logoUrl && !err
        ? <img src={logoUrl} alt={name} className="w-full h-full object-cover" onError={() => setErr(true)} />
        : <span className="text-2xl font-extrabold text-slate-400">{tag.slice(0, 3)}</span>
      }
    </div>
  );
}

export const MatchDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: matchData, isLoading, error, refetch } = useMatchWithGames(id || '');
  const { socket } = useSocket();

  // Real-time updates via Socket.IO
  useEffect(() => {
    if (!socket || !id) return;

    // Join match room
    socket.emit('join_match', id);

    // Listen for real-time updates
    socket.on('score_update', (data: { scoreA: number; scoreB: number }) => {
      console.log('📡 Received score_update:', data);
      void refetch();
    });

    socket.on('game_added', () => {
      console.log('📡 Received game_added');
      void refetch();
    });

    socket.on('match_status_change', (data: { status: string }) => {
      console.log('📡 Received match_status_change:', data.status);
      void refetch();
    });

    socket.on('match_update', () => {
      console.log('📡 Received match_update');
      void refetch();
    });

    // Cleanup
    return () => {
      socket.emit('leave_match', id);
      socket.off('score_update');
      socket.off('game_added');
      socket.off('match_status_change');
      socket.off('match_update');
    };
  }, [socket, id, refetch]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (error || !matchData) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-400">
        <AlertCircle className="mb-3 size-12 opacity-40" />
        <p className="font-medium text-slate-400">Không tìm thấy trận đấu</p>
        <Link to="/schedule" className="mt-4 text-sm text-amber-400 hover:underline">← Quay lại lịch đấu</Link>
      </div>
    );
  }

  const match = matchData;
  const games = matchData.games || [];
  const isLive = match.status === 'live'; // BE uses 'live', not 'live'

  function fmtDateTime(iso: string) {
    return new Date(iso).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Back */}
      <Link to="/schedule" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-amber-400 transition-colors">
        <ArrowLeft className="size-4" /> Lịch thi đấu
      </Link>

      {/* Hero card */}
      <div className={`relative overflow-hidden rounded-2xl border p-6 md:p-8 ${
        isLive ? 'border-amber-500/50 bg-gradient-to-br from-amber-950 to-card shadow-[0_0_32px_rgba(245,158,11,0.12)]'
               : 'border-white/10 public-card'
      }`}>
        {isLive && <div className="pointer-events-none absolute inset-0 bg-amber-500/3" />}

        {/* Status + round */}
        <div className="mb-6 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {typeof match.round === 'string' ? match.round : match.round?.name || 'Unknown'}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">{match.format}</p>
          </div>
          <MatchStatusBadge status={match.status} />
        </div>

        {/* VS panel */}
        <div className="flex items-center justify-between gap-4">
          {/* Team A */}
          <div className="flex flex-1 flex-col items-center gap-3 text-center">
            <MatchTeamLogo name={match.teamA?.name ?? 'TBD'} tag={match.teamA?.tag ?? '?'} logoUrl={match.teamA?.logoUrl} />
            <div>
              <p className={`text-lg font-extrabold ${match.winnerId === match.teamA?._id ? 'text-amber-400' : 'text-white'}`}>
                {match.teamA?.name ?? 'TBD'}
              </p>
              <p className="text-xs text-slate-400">{match.teamA?.tag}</p>
            </div>
          </div>

          {/* Score */}
          <div className="flex flex-col items-center gap-2">
            {match.status === 'scheduled' ? (
              <span className="text-2xl font-bold text-slate-400">VS</span>
            ) : (
              <div className="flex items-center gap-3">
                <span className={`text-4xl font-black tabular-nums ${match.winnerId === match.teamA?._id ? 'text-amber-400' : 'text-white'}`}>
                  {match.scoreA ?? 0}
                </span>
                <span className="text-2xl text-zinc-700">:</span>
                <span className={`text-4xl font-black tabular-nums ${match.winnerId === match.teamB?._id ? 'text-amber-400' : 'text-white'}`}>
                  {match.scoreB ?? 0}
                </span>
              </div>
            )}
            {match.winnerId && (
              <span className="flex items-center gap-1 text-xs text-amber-400">
                <Trophy className="size-3" /> Kết quả chính thức
              </span>
            )}
          </div>

          {/* Team B */}
          <div className="flex flex-1 flex-col items-center gap-3 text-center">
            <MatchTeamLogo name={match.teamB?.name ?? 'TBD'} tag={match.teamB?.tag ?? '?'} logoUrl={match.teamB?.logoUrl} />
            <div>
              <p className={`text-lg font-extrabold ${match.winnerId === match.teamB?._id ? 'text-amber-400' : 'text-white'}`}>
                {match.teamB?.name ?? 'TBD'}
              </p>
              <p className="text-xs text-slate-400">{match.teamB?.tag}</p>
            </div>
          </div>
        </div>

        {/* Info row */}
        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/10/60 pt-4 text-xs text-slate-500">
          <span className="flex items-center gap-1"><Calendar className="size-3" /> {fmtDateTime(match.scheduledAt)}</span>
          {match.refereeName && <span className="flex items-center gap-1"><Clock className="size-3" /> Trọng tài: {match.refereeName}</span>}
        </div>
      </div>

      {/* Per-game results */}
      {games && games.length > 0 && (
        <div className="rounded-xl border border-white/10 public-card p-5">
          <h2 className="mb-4 text-sm font-bold text-white">Kết quả từng ván</h2>
          <div className="space-y-2">
            {games.map(g => {
              // g.winner is populated by backend
              const winner = g.winner;
              return (
                <div key={g._id} className="flex items-center justify-between rounded-lg border border-white/10/60 bg-muted/30 px-4 py-2.5">
                  <span className="text-xs text-slate-500">Ván {g.gameNumber}</span>
                  <span className="text-sm font-semibold text-white">
                    {winner?.name ?? 'TBD'} <span className="text-amber-400">thắng</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recordings */}
      {match.fullMatchUrl && match.recordingStatus === 'published' && (
        <div className="rounded-xl border border-white/10 public-card p-5">
          <h2 className="mb-3 text-sm font-bold text-white">Bản ghi trận đấu</h2>
          <YouTubeEmbed url={match.fullMatchUrl} title="Full Match" />
        </div>
      )}

      {/* Live notice */}
      {isLive && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-sm text-amber-400">
          <span className="size-2 animate-pulse rounded-full bg-amber-500" />
          Trận đang diễn ra — tỉ số được cập nhật sau mỗi ván. Bảng xếp hạng chỉ đổi sau khi admin xác nhận kết quả.
        </div>
      )}
    </div>
  );
};
