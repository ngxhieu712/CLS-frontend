import { useState } from 'react';
import { Upload, Eye, CheckCircle, X, Play } from 'lucide-react';
import { RecordingStatusBadge } from '@/shared/components/status-badge';
import { getRoundName } from '@/shared/lib/match-helpers';
import { LoadingState } from '@/shared/components/loading-state';
import { ErrorState } from '@/shared/components/error-state';
import { EmptyState } from '@/shared/components/empty-state';
import { useConfirmedMatches, useUpdateRecording } from '../hooks/use-editor';
import type { RecordingStatus } from '@/shared/types/esports.types';

const STATUS_TABS: { value: RecordingStatus | 'all'; label: string }[] = [
  { value: 'all',      label: 'Tất cả' },
  { value: 'none',     label: 'Chưa có' },
  { value: 'editing',  label: 'Đang biên tập' },
  { value: 'published',label: 'Đã đăng' },
];

export const RecordingManagerPage = () => {
  const [filter, setFilter] = useState<RecordingStatus | 'all'>('all');
  const [editing, setEditing] = useState<string | null>(null);
  const [ytLink, setYtLink] = useState('');

  const { data: matches = [], isLoading, error } = useConfirmedMatches();
  const updateRecording = useUpdateRecording();

  const filtered = matches.filter(m => filter === 'all' || m.recordingStatus === filter);

  const saveRecording = (matchId: string) => {
    updateRecording.mutate(
      { matchId, input: { fullMatchUrl: ytLink, recordingStatus: 'editing' } },
      {
        onSuccess: () => {
          setEditing(null);
          setYtLink('');
        },
      }
    );
  };

  const publish = (matchId: string) => {
    updateRecording.mutate({ matchId, input: { recordingStatus: 'published' } });
  };

  const counts = {
    none: matches.filter(m => m.recordingStatus === 'none').length,
    editing: matches.filter(m => m.recordingStatus === 'editing').length,
    published: matches.filter(m => m.recordingStatus === 'published').length,
  };

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} title="Không thể tải danh sách trận đấu" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Quản lý bản ghi</h1>
        <p className="mt-1 text-sm text-muted-foreground">Upload highlight & dán link YouTube cho các trận đã có kết quả</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Chưa có', count: counts.none, color: 'text-muted-foreground' },
          { label: 'Đang biên tập', count: counts.editing, color: 'text-blue-400' },
          { label: 'Đã đăng', count: counts.published, color: 'text-emerald-400' },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4 text-center">
            <p className={`text-2xl font-black ${s.color}`}>{s.count}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto">
        {STATUS_TABS.map(t => (
          <button
            key={t.value}
            onClick={() => setFilter(t.value)}
            className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              filter === t.value
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-400'
                : 'border-border bg-muted/30 text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Match list */}
      {matches.length === 0 ? (
        <EmptyState
          title="Chưa có trận nào xác nhận"
          description="Các trận đã xác nhận kết quả sẽ hiển thị ở đây để bạn thêm bản ghi."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(m => {
            const isEditing = editing === m._id;

            return (
              <div key={m._id} className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="flex items-center justify-between gap-4 px-4 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-xs text-muted-foreground">{getRoundName(m.round)} · {m.round.type}</span>
                      <RecordingStatusBadge status={m.recordingStatus} />
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-foreground">{m.teamA?.name ?? 'TBD'}</span>
                      <span className="font-black text-amber-400">{m.scoreA} : {m.scoreB}</span>
                      <span className="font-medium text-foreground">{m.teamB?.name ?? 'TBD'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {m.recordingStatus === 'editing' && (
                      <button
                        onClick={() => publish(m._id)}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25 cursor-pointer transition-colors"
                      >
                        <CheckCircle className="size-3.5" /> Đăng
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (isEditing) {
                          setEditing(null);
                          setYtLink('');
                        } else {
                          setEditing(m._id);
                          setYtLink(m.fullMatchUrl || '');
                        }
                      }}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                        isEditing
                          ? 'border-border bg-muted/50 text-muted-foreground'
                          : 'border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                      }`}
                    >
                      {isEditing ? <><X className="size-3.5" /> Đóng</> : <><Upload className="size-3.5" /> Chỉnh sửa</>}
                    </button>
                  </div>
                </div>

                {/* Edit panel */}
                {isEditing && (
                  <div className="border-t border-border bg-background px-4 py-4 space-y-3">
                    {/* Full Match Video URL */}
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground flex items-center gap-1.5">
                        <Play className="size-3" /> Link YouTube — Full trận
                      </label>
                      <input
                        type="url"
                        value={ytLink}
                        onChange={e => setYtLink(e.target.value)}
                        placeholder="https://youtube.com/watch?v=..."
                        className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500/50 focus:outline-none"
                      />
                      <p className="mt-1 text-xs text-muted-foreground">Video sẽ được nhúng trực tiếp trong trang</p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveRecording(m._id)}
                        disabled={updateRecording.isPending}
                        className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-black cursor-pointer hover:opacity-90 disabled:opacity-50"
                      >
                        <Eye className="size-4" /> Lưu & Xem trước
                      </button>
                      <button 
                        onClick={() => { setEditing(null); setHlLink(''); setYtLink(''); }} 
                        className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground cursor-pointer"
                      >
                        Huỷ
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <p className="py-12 text-center text-muted-foreground">Không có trận nào trong danh mục này</p>
          )}
        </div>
      )}
    </div>
  );
};
