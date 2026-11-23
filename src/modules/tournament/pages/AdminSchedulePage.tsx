import { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/shared/components/page-header';
import { MatchStatusBadge } from '@/shared/components/status-badge';
import { TeamAvatar } from '@/shared/components/team-avatar';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { LoadingState } from '@/shared/components/loading-state';
import { ErrorState } from '@/shared/components/error-state';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { useMatches, useCreateMatch, useDeleteMatch, useRounds, useGroups } from '@/modules/esports';
import { getRoundName } from '@/shared/lib/match-helpers';

const toLocalDateTime = (iso: string) => {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export const AdminSchedulePage = () => {
  const { data: matches = [], isLoading, error } = useMatches();
  const { data: rounds = [], isLoading: roundsLoading } = useRounds();
  const { data: groups = [], isLoading: groupsLoading } = useGroups();
  const createMatchMutation = useCreateMatch();
  const deleteMatchMutation = useDeleteMatch();

  const [query, setQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form states
  const [selectedRound, setSelectedRound] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [teamALabel, setTeamALabel] = useState('');
  const [teamBLabel, setTeamBLabel] = useState('');
  const [scheduledTime, setScheduledTime] = useState(toLocalDateTime(new Date().toISOString()));

  const filteredMatches = useMemo(() => 
    matches.filter((match) => {
      const searchText = `${getRoundName(match.round)} ${match.teamA?.name ?? match.teamALabel ?? ''} ${match.teamB?.name ?? match.teamBLabel ?? ''}`.toLowerCase();
      return searchText.includes(query.trim().toLowerCase());
    }), 
    [matches, query]
  );

  const handleCreate = async () => {
    if (!selectedRound || !teamALabel.trim() || !teamBLabel.trim()) {
      return toast.error('Vui lòng điền đầy đủ thông tin');
    }

    const selectedRoundData = rounds.find((r) => r._id === selectedRound);
    const isGroupRound = selectedRoundData?.type === 'group';

    if (isGroupRound && !selectedGroup) {
      return toast.error('Vòng bảng cần chọn bảng đấu');
    }

    try {
      await createMatchMutation.mutateAsync({
        round: selectedRound,
        group: isGroupRound ? selectedGroup : undefined,
        teamALabel,
        teamBLabel,
        scheduledAt: new Date(scheduledTime).toISOString(),
      });

      // Reset form
      setShowCreateForm(false);
      setSelectedRound('');
      setSelectedGroup('');
      setTeamALabel('');
      setTeamBLabel('');
      setScheduledTime(toLocalDateTime(new Date().toISOString()));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Tạo trận đấu thất bại');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMatchMutation.mutateAsync(deleteId);
      setDeleteId(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xóa trận đấu thất bại');
    }
  };

  if (isLoading || roundsLoading || groupsLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} />;

  const selectedRoundData = rounds.find((r) => r._id === selectedRound);
  const isGroupRound = selectedRoundData?.type === 'group';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý lịch thi đấu"
        description="Tạo, chỉnh sửa và quản lý các trận đấu"
      />

      {/* Search & Create */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm trận đấu..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button onClick={() => setShowCreateForm(!showCreateForm)}>
          <Plus className="size-4" />
          Tạo trận mới
        </Button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h3 className="font-bold text-lg">Tạo trận đấu mới</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1.5">Vòng đấu *</label>
              <Select value={selectedRound} onValueChange={setSelectedRound}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn vòng đấu" />
                </SelectTrigger>
                <SelectContent>
                  {rounds.map((round) => (
                    <SelectItem key={round._id} value={round._id}>
                      {round.name} ({round.type === 'group' ? 'Vòng bảng' : 'Playoff'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isGroupRound && (
              <div>
                <label className="block text-sm font-medium mb-1.5">Bảng đấu *</label>
                <Select value={selectedGroup} onValueChange={setSelectedGroup}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn bảng" />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((group) => (
                      <SelectItem key={group._id} value={group._id}>
                        {group.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1.5">Nhãn đội A *</label>
              <Input
                placeholder="VD: Winner Bảng A"
                value={teamALabel}
                onChange={(e) => setTeamALabel(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Nhãn đội B *</label>
              <Input
                placeholder="VD: Runner-up Bảng B"
                value={teamBLabel}
                onChange={(e) => setTeamBLabel(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Thời gian thi đấu *</label>
              <Input
                type="datetime-local"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleCreate} disabled={createMatchMutation.isPending}>
              {createMatchMutation.isPending ? 'Đang tạo...' : 'Tạo trận'}
            </Button>
            <Button variant="ghost" onClick={() => setShowCreateForm(false)}>
              Hủy
            </Button>
          </div>
        </div>
      )}

      {/* Matches Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Trận đấu
                </th>
                <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Thời gian
                </th>
                <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Trạng thái
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredMatches.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    Không tìm thấy trận đấu
                  </td>
                </tr>
              ) : (
                filteredMatches.map((match) => (
                  <tr key={match._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <TeamAvatar
                          name={match.teamA?.name ?? match.teamALabel ?? 'TBD'}
                          tag={match.teamA?.tag ?? '?'}
                          logoUrl={match.teamA?.logoUrl}
                          size="xs"
                        />
                        <span className="font-semibold text-sm">
                          {match.teamA?.name ?? match.teamALabel ?? 'TBD'}
                        </span>
                        <span className="text-muted-foreground">vs</span>
                        <TeamAvatar
                          name={match.teamB?.name ?? match.teamBLabel ?? 'TBD'}
                          tag={match.teamB?.tag ?? '?'}
                          logoUrl={match.teamB?.logoUrl}
                          size="xs"
                        />
                        <span className="font-semibold text-sm">
                          {match.teamB?.name ?? match.teamBLabel ?? 'TBD'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {getRoundName(match.round)} · {match.format}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums text-muted-foreground">
                      {new Date(match.scheduledAt).toLocaleString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3.5">
                      <MatchStatusBadge status={match.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteId(match._id)}
                        disabled={match.status !== 'scheduled'}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Xác nhận xóa trận đấu"
        description="Bạn có chắc muốn xóa trận đấu này? Hành động này không thể hoàn tác."
        onConfirm={handleDelete}
        confirmLabel="Xóa"
        destructive
        pending={deleteMatchMutation.isPending}
      />
    </div>
  );
};
