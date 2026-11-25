import { useState } from 'react';
import { Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { LoadingState } from '@/shared/components/loading-state';
import { ErrorState } from '@/shared/components/error-state';
import { EmptyState } from '@/shared/components/empty-state';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { RosterFormDialog } from '@/modules/tournament/components/RosterFormDialog';
import { useMyTeam, useUpdateMyRoster, useMyPlayers, useCreatePlayer, useUpdatePlayer, useRemovePlayer } from '../hooks/use-team';
import type { PlayerInfo } from '../types/team.types';

export const RosterPage = () => {
  const { data: team, isLoading: teamLoading, error: teamError } = useMyTeam();
  const { data: players = [], isLoading: playersLoading, error: playersError, refetch: refetchPlayers } = useMyPlayers();
  const updateRosterMutation = useUpdateMyRoster();
  const createPlayerMutation = useCreatePlayer();
  const updatePlayerMutation = useUpdatePlayer();
  const removePlayerMutation = useRemovePlayer();
  
  const [showRosterForm, setShowRosterForm] = useState(false);
  const [showPlayerForm, setShowPlayerForm] = useState(false);
  const [playerForm, setPlayerForm] = useState({ nickname: '', fullName: '', position: '' });

  if (teamLoading) return <LoadingState />;
  
  if (teamError) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold text-foreground">Quản lý đội hình</h1>
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-center">
          <p className="mb-2 font-medium text-red-600 dark:text-red-400">Không tìm thấy đội</p>
          <p className="text-sm text-muted-foreground">
            Tài khoản của bạn chưa có đội. Vui lòng đăng ký đội trước khi quản lý đội hình.
          </p>
        </div>
      </div>
    );
  }
  
  if (!team) return <ErrorState error={new Error('Team not found')} />;

  const hasRoster = team.roster && team.roster.length > 0;
  
  // Players might not load if team just created, show empty instead of error
  const starters = players.filter((p) => p.status === 'starter');
  const substitutes = players.filter((p) => p.status === 'substitute');

  const handleSaveRoster = async (roster: PlayerInfo[]) => {
    try {
      await updateRosterMutation.mutateAsync({ roster });
      setShowRosterForm(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleAddPlayer = () => {
    if (!playerForm.nickname.trim()) {
      toast.error('Vui lòng nhập nickname');
      return;
    }
    
    createPlayerMutation.mutate(
      { ...playerForm, status: 'substitute' },
      {
        onSuccess: () => {
          setPlayerForm({ nickname: '', fullName: '', position: '' });
          setShowPlayerForm(false);
          toast.success('Đã thêm tuyển thủ');
        },
      }
    );
  };

  const handleToggleStatus = (id: string, currentStatus: 'starter' | 'substitute') => {
    if (currentStatus === 'substitute' && starters.length >= 5) {
      toast.error('Đã đủ 5 chính thức');
      return;
    }
    
    updatePlayerMutation.mutate({
      id,
      input: { status: currentStatus === 'starter' ? 'substitute' : 'starter' },
    });
  };

  const handleRemovePlayer = (id: string) => {
    if (!confirm('Xác nhận xóa tuyển thủ này?')) return;
    removePlayerMutation.mutate(id);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Quản lý đội hình</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Đội hình chính thức: {hasRoster ? '5/5' : '0/5'} · Toàn đội: {players.length}/20 ({starters.length} chính thức, {substitutes.length} dự bị)
        </p>
      </div>

      {/* Section 1: Official Roster (5 starters for display) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">Đội hình chính thức</h2>
            <p className="text-sm text-muted-foreground">5 cầu thủ xuất phát (hiển thị công khai)</p>
          </div>
          <Button onClick={() => setShowRosterForm(true)} size="sm">
            {hasRoster ? (
              <>
                <Pencil className="size-4" /> Sửa
              </>
            ) : (
              <>
                <Plus className="size-4" /> Thiết lập
              </>
            )}
          </Button>
        </div>

        {hasRoster ? (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="p-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {team.roster.map((player) => (
                  <div key={player.gameId} className="rounded-lg border border-border bg-muted/20 p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{player.gameId}</p>
                        <p className="mt-0.5 text-sm text-muted-foreground">{player.fullName}</p>
                      </div>
                      <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                        {player.role}
                      </span>
                    </div>
                    {player.captain && (
                      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                        👑 Đội trưởng
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-6">
            <div className="text-center">
              <p className="mb-2 font-medium text-amber-600 dark:text-amber-400">Chưa thiết lập đội hình chính thức</p>
              <p className="mb-3 text-sm text-muted-foreground">
                Đội hình chính thức gồm 5 vị trí: Top, Jungle, Mid, ADC, Support
              </p>
              <Button onClick={() => setShowRosterForm(true)} size="sm">
                <Plus className="size-4" /> Thiết lập ngay
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Section 2: Full Squad Management */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">Quản lý toàn đội</h2>
            <p className="text-sm text-muted-foreground">Thêm, xóa, phân loại chính thức/dự bị (tối đa 20 người)</p>
          </div>
          <Button onClick={() => setShowPlayerForm(true)} size="sm" disabled={players.length >= 20 || playersLoading}>
            <Plus className="size-4" /> Thêm tuyển thủ
          </Button>
        </div>

        {showPlayerForm && (
          <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-4">
            <Input
              placeholder="Nickname *"
              value={playerForm.nickname}
              onChange={(e) => setPlayerForm({ ...playerForm, nickname: e.target.value })}
            />
            <Input
              placeholder="Họ tên"
              value={playerForm.fullName}
              onChange={(e) => setPlayerForm({ ...playerForm, fullName: e.target.value })}
            />
            <Input
              placeholder="Vị trí"
              value={playerForm.position}
              onChange={(e) => setPlayerForm({ ...playerForm, position: e.target.value })}
            />
            <div className="flex gap-2">
              <Button disabled={createPlayerMutation.isPending} onClick={handleAddPlayer}>
                Lưu
              </Button>
              <Button variant="outline" onClick={() => setShowPlayerForm(false)}>
                Hủy
              </Button>
            </div>
          </div>
        )}

        {playersLoading ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">Đang tải danh sách tuyển thủ...</p>
          </div>
        ) : playersError ? (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-6 text-center">
            <p className="mb-2 font-medium text-amber-600 dark:text-amber-400">Không thể tải danh sách tuyển thủ</p>
            <p className="mb-3 text-sm text-muted-foreground">
              Có lỗi xảy ra khi tải danh sách. Vui lòng thử lại.
            </p>
            <Button onClick={() => void refetchPlayers()} size="sm" variant="outline">
              Thử lại
            </Button>
          </div>
        ) : players.length === 0 ? (
          <EmptyState
            title="Chưa có tuyển thủ"
            description="Thêm tuyển thủ đầu tiên cho đội. Có thể thêm tối đa 20 người."
          />
        ) : (
          <>
            {starters.length > 0 && (
              <PlayerTable
                title="Chính thức"
                players={starters}
                onToggle={handleToggleStatus}
                onRemove={handleRemovePlayer}
                disabled={updatePlayerMutation.isPending || removePlayerMutation.isPending}
              />
            )}
            {substitutes.length > 0 && (
              <PlayerTable
                title="Dự bị"
                players={substitutes}
                onToggle={handleToggleStatus}
                onRemove={handleRemovePlayer}
                disabled={updatePlayerMutation.isPending || removePlayerMutation.isPending}
              />
            )}
          </>
        )}
      </div>

      {/* Info Card */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-sm">
        <p className="font-medium text-blue-700 dark:text-blue-300">📋 Phân biệt 2 mục</p>
        <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
          <li>• <strong>Đội hình chính thức:</strong> 5 người xuất phát (Top, Jungle, Mid, ADC, Support) - hiển thị công khai</li>
          <li>• <strong>Quản lý toàn đội:</strong> Danh sách đầy đủ (tối đa 20 người) - phân loại chính thức/dự bị</li>
          <li>• Có thể thêm dự bị, nhưng chỉ 5 chính thức được hiển thị ở đội hình chính thức</li>
        </ul>
      </div>

      {/* Roster Form Dialog */}
      {showRosterForm && (
        <RosterFormDialog
          teamName={team.name}
          initialRoster={team.roster || []}
          onSubmit={handleSaveRoster}
          onClose={() => setShowRosterForm(false)}
          isSubmitting={updateRosterMutation.isPending}
        />
      )}
    </div>
  );
};

function PlayerTable({
  title,
  players,
  onToggle,
  onRemove,
  disabled,
}: {
  title: string;
  players: Array<{ _id: string; nickname: string; fullName?: string; position?: string; status: 'starter' | 'substitute' }>;
  onToggle: (id: string, status: 'starter' | 'substitute') => void;
  onRemove: (id: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="border-b border-border bg-muted/40 px-4 py-3">
        <h3 className="text-sm font-semibold text-foreground">
          {title} ({players.length})
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/20">
            <tr className="text-left text-muted-foreground">
              <th className="px-4 py-2">Nickname</th>
              <th className="px-4 py-2">Họ tên</th>
              <th className="px-4 py-2">Vị trí</th>
              <th className="px-4 py-2 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {players.map((player) => (
              <tr key={player._id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{player.nickname}</td>
                <td className="px-4 py-3">{player.fullName || '—'}</td>
                <td className="px-4 py-3">{player.position || '—'}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={disabled}
                      aria-label="Đổi trạng thái"
                      onClick={() => onToggle(player._id, player.status)}
                      className="h-8 w-8 p-0"
                    >
                      <Star className="size-4" fill={player.status === 'starter' ? 'currentColor' : 'none'} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={disabled}
                      aria-label="Xóa"
                      onClick={() => onRemove(player._id)}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
