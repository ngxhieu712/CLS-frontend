import { useMemo, useState, useEffect } from 'react';
import { Shuffle, Check, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTeams, useBulkAssignGroups } from '@/modules/admin/hooks/use-admin';
import { useGroups } from '@/modules/esports';
import { LoadingState } from '@/shared/components/loading-state';
import { ErrorState } from '@/shared/components/error-state';
import { TeamAvatar } from '@/shared/components/team-avatar';
import type { PendingTeam } from '@/modules/admin/types/admin.types';

type GroupAssignment = Record<string, string[]>; // groupId → teamIds[]

export const DrawPage = () => {
  // Fetch data from API
  const { data: teams = [], isLoading: teamsLoading, error: teamsError } = useAdminTeams({ status: 'approved' });
  const { data: groups = [], isLoading: groupsLoading, error: groupsError } = useGroups();
  const bulkAssignMutation = useBulkAssignGroups();

  // Build initial assignment from teams with group field
  const initialAssignment = useMemo(() => {
    const assignment: GroupAssignment = {};
    groups.forEach(g => { assignment[g._id] = []; });
    teams.forEach((team: PendingTeam) => {
      const groupId = (team as any).group as string | null;
      if (groupId && assignment[groupId]) {
        assignment[groupId].push(team._id);
      }
    });
    return assignment;
  }, [teams, groups]);

  // Derive confirmed state từ data: tất cả teams đều có group → đã chia bảng xong
  const isAlreadyAssigned = useMemo(() =>
    teams.length > 0 && teams.every((t: PendingTeam) => !!(t as any).group),
    [teams]
  );

  const [assignment, setAssignment] = useState<GroupAssignment>({});
  const [confirmed, setConfirmed] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOverGroup, setDragOverGroup] = useState<string | null>(null);

  // Sync assignment + confirmed từ server data mỗi khi data load
  useEffect(() => {
    if (groups.length > 0) {
      setAssignment(initialAssignment);
    }
    if (isAlreadyAssigned) {
      setConfirmed(true);
    }
  }, [initialAssignment, groups.length, isAlreadyAssigned]);

  const shuffle = () => {
    if (confirmed) return toast.error('Bảng đã được xác nhận');
    const shuffled = [...teams].sort(() => Math.random() - 0.5);
    const newAssignment: GroupAssignment = {};
    
    groups.forEach((g, i) => {
      const start = i * 4;
      const teamsForGroup = shuffled.slice(start, start + 4);
      newAssignment[g._id] = teamsForGroup.map(t => t._id);
    });
    
    setAssignment(newAssignment);
    toast.success('Bốc thăm ngẫu nhiên thành công!');
  };

  const handleDragStart = (teamId: string) => setDragging(teamId);
  const handleDrop = (targetGroupId: string) => {
    if (!dragging || confirmed) return;
    const sourceGroupId = Object.entries(assignment).find(([, ids]) => ids.includes(dragging))?.[0];
    if (!sourceGroupId || sourceGroupId === targetGroupId) return;

    setAssignment(prev => ({
      ...prev,
      [sourceGroupId]: prev[sourceGroupId].filter(id => id !== dragging),
      [targetGroupId]: [...prev[targetGroupId], dragging],
    }));
    setDragging(null);
    setDragOverGroup(null);
  };

  const confirmDraw = async () => {
    try {
      await bulkAssignMutation.mutateAsync({ assignments: assignment });
      setConfirmed(true);
    } catch (error) {
      // Error toast handled by mutation
      console.error('Failed to save draw:', error);
    }
  };

  if (teamsLoading || groupsLoading) {
    return <LoadingState />;
  }

  if (teamsError) {
    return <ErrorState error={teamsError} />;
  }

  if (groupsError) {
    return <ErrorState error={groupsError} />;
  }

  if (teams.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Chia bảng &amp; Bốc thăm</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kéo thả đội giữa các bảng, hoặc bốc thăm ngẫu nhiên</p>
        </div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-400">
          Chưa có đội nào được duyệt. Vui lòng duyệt hồ sơ đội trước khi chia bảng.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Chia bảng &amp; Bốc thăm</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kéo thả đội giữa các bảng, hoặc bốc thăm ngẫu nhiên</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={shuffle}
            disabled={confirmed || bulkAssignMutation.isPending}
            className="flex items-center gap-2 rounded-xl border border-border bg-muted/50 px-4 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <Shuffle className="size-4" /> Bốc thăm ngẫu nhiên
          </button>
          {confirmed ? (
            <>
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-400">
                <Lock className="size-4" /> Đã khoá chia bảng
              </div>
              <button
                onClick={() => setConfirmed(false)}
                className="flex items-center gap-2 rounded-xl border border-border bg-muted/50 px-4 py-2 text-sm font-medium text-foreground hover:bg-muted cursor-pointer transition-colors"
              >
                Mở lại để chỉnh
              </button>
            </>
          ) : (
            <button
              onClick={confirmDraw}
              disabled={bulkAssignMutation.isPending}
              className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-black hover:opacity-90 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Check className="size-4" /> {bulkAssignMutation.isPending ? 'Đang lưu...' : 'Xác nhận chia bảng'}
            </button>
          )}
        </div>
      </div>

      {!confirmed && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-400">
          Kéo thả đội giữa các bảng để điều chỉnh thủ công. Nhấn "Xác nhận chia bảng" để khoá lại.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map(g => {
          const teamIds = assignment[g._id] ?? [];
          const groupTeams = teamIds.map(id => teams.find(t => t._id === id)!).filter(Boolean);
          const isOver = dragOverGroup === g._id;
          return (
            <div
              key={g._id}
              onDragOver={e => { e.preventDefault(); setDragOverGroup(g._id); }}
              onDragLeave={() => setDragOverGroup(null)}
              onDrop={() => handleDrop(g._id)}
              className={`rounded-xl border p-4 transition-all min-h-[180px] ${
                isOver ? 'border-amber-500/60 bg-amber-500/8' : 'border-border bg-card'
              }`}
            >
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-400">{g.name}</p>
              <div className="space-y-2">
                {groupTeams.map((t: PendingTeam) => (
                  <div
                    key={t._id}
                    draggable={!confirmed}
                    onDragStart={() => handleDragStart(t._id)}
                    className={`flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2.5 ${!confirmed ? 'cursor-grab active:cursor-grabbing' : ''} hover:bg-muted/60 transition-colors`}
                  >
                    <TeamAvatar name={t.name} tag={t.tag} logoUrl={t.logo} size="sm" />
                    <span className="text-sm font-medium text-foreground">{t.name}</span>
                  </div>
                ))}
                {groupTeams.length < 4 && !confirmed && (
                  <div className={`rounded-lg border-2 border-dashed px-3 py-3 text-center text-xs text-muted-foreground ${isOver ? 'border-amber-500/40' : 'border-border'}`}>
                    Thả đội vào đây
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
