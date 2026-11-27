import { Clock, CheckCircle, AlertTriangle, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMyMatches } from '../hooks/use-referee';
import { MatchStatusBadge } from '@/shared/components/status-badge';
import { StatCard } from '@/shared/components/stat-card';
import { LoadingState } from '@/shared/components/loading-state';
import { ErrorState } from '@/shared/components/error-state';
import { EmptyState } from '@/shared/components/empty-state';

export const RefereeDashboardPage = () => {
  const { data: assignments = [], isLoading, error } = useMyMatches();

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState />;

  // Extract matches from assignments
  const matches = assignments.map((a: any) => a.match).filter(Boolean);

  const pendingMatches = matches.filter((m: any) => 
    m.status === 'scheduled' || m.status === 'live'
  );
  const doneMatches = matches.filter((m: any) => 
    m.status === 'submitted' || m.status === 'confirmed'
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Dashboard Trọng tài</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {assignments.length > 0 
            ? `${assignments.find((a: any) => a.role === 'main') ? 'Trọng tài chính' : 'Trọng tài phụ'} • ${matches.length} trận được phân công`
            : 'Chưa có trận nào được phân công'
          }
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Trận được giao" value={matches.length} icon={Shield} />
        <StatCard label="Sắp diễn ra" value={pendingMatches.length} icon={Clock} hint="cần chuẩn bị" />
        <StatCard label="Đã gửi kết quả" value={doneMatches.length} icon={CheckCircle} />
      </div>

      {matches.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="Chưa có trận nào"
          description="Bạn chưa được phân công trọng tài cho trận nào."
        />
      ) : (
        <>
          {/* Pending matches */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="border-b border-border px-4 py-3 flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-400" />
              <p className="text-sm font-bold text-foreground">Trận cần xử lý</p>
            </div>
            <div className="divide-y divide-border">
              {pendingMatches.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  Không có trận nào cần xử lý
                </p>
              ) : (
                pendingMatches.map((m: any) => (
                  <div key={m._id} className="flex items-center justify-between gap-4 px-4 py-4">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-muted-foreground">
                          {m.round?.name || 'Vòng đấu'}
                        </span>
                        <MatchStatusBadge status={m.status} />
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-foreground">
                          {m.teamA?.name || m.teamALabel || 'TBD'}
                        </span>
                        <span className="text-muted-foreground">vs</span>
                        <span className="text-sm text-foreground">
                          {m.teamB?.name || m.teamBLabel || 'TBD'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {m.scheduledAt
                          ? new Date(m.scheduledAt).toLocaleString('vi-VN', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Chưa xếp lịch'}
                      </p>
                    </div>
                    <Link
                      to={`/referee/match/${m._id}`}
                      className="shrink-0 rounded-lg bg-amber-500/15 border border-amber-500/30 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-amber-500/25 transition-colors"
                    >
                      {m.status === 'live' ? 'Tiếp tục' : 'Bắt đầu'}
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Done matches */}
          {doneMatches.length > 0 && (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="border-b border-border px-4 py-3 flex items-center gap-2">
                <CheckCircle className="size-4 text-emerald-400" />
                <p className="text-sm font-bold text-foreground">Đã gửi kết quả</p>
              </div>
              <div className="divide-y divide-border">
                {doneMatches.map((m: any) => (
                  <div key={m._id} className="flex items-center justify-between gap-4 px-4 py-3">
                    <div>
                      <p className="text-sm text-foreground">
                        {m.teamA?.name || m.teamALabel || 'TBD'} vs{' '}
                        {m.teamB?.name || m.teamBLabel || 'TBD'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {m.round?.name || 'Vòng đấu'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground tabular-nums">
                        {m.scoreA ?? 0} : {m.scoreB ?? 0}
                      </span>
                      <MatchStatusBadge status={m.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
