import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { FormField } from '@/shared/components/form-field';
import type { PlayerInfo, PlayerRole } from '@/modules/admin/types/admin.types';

const ROLES: PlayerRole[] = ['Top', 'Jungle', 'Mid', 'ADC', 'Support'];

const rosterSchema = z.object({
  players: z.array(z.object({
    gameId: z.string().trim().min(1, 'Vui lòng nhập tên game ID').max(50, 'Tối đa 50 ký tự'),
    fullName: z.string().trim().min(1, 'Vui lòng nhập họ tên thật').max(100, 'Tối đa 100 ký tự'),
    role: z.enum(ROLES),
    captain: z.boolean(),
  })).length(5),
}).refine(
  (data) => {
    const captainCount = data.players.filter(p => p.captain).length;
    return captainCount === 1;
  },
  {
    message: 'Phải có đúng 1 đội trưởng',
    path: ['players'],
  }
);

type RosterFormData = z.infer<typeof rosterSchema>;

interface RosterFormDialogProps {
  teamName: string;
  initialRoster: PlayerInfo[];
  onSubmit: (roster: PlayerInfo[]) => void | Promise<void>;
  onClose: () => void;
  isSubmitting?: boolean;
}

export const RosterFormDialog = ({ teamName, initialRoster, onSubmit, onClose, isSubmitting }: RosterFormDialogProps) => {
  const [captainIndex, setCaptainIndex] = useState(() => {
    if (!initialRoster || initialRoster.length === 0) return 0;
    const idx = initialRoster.findIndex(p => p.captain);
    return idx >= 0 ? idx : 0;
  });

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<RosterFormData>({
    resolver: zodResolver(rosterSchema),
    defaultValues: {
      players: (initialRoster && initialRoster.length === 5) ? initialRoster : ROLES.map((role, index) => ({
        gameId: '',
        fullName: '',
        role,
        captain: index === 0,
      })),
    },
  });

  const handleCaptainChange = (index: number) => {
    // Unset old captain
    setValue(`players.${captainIndex}.captain`, false);
    // Set new captain
    setValue(`players.${index}.captain`, true);
    setCaptainIndex(index);
  };

  const handleFormSubmit = (data: RosterFormData) => {
    onSubmit(data.players);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">Sửa đội hình</h2>
            <p className="mt-1 text-sm text-muted-foreground">{teamName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 hover:bg-muted disabled:opacity-50"
            aria-label="Đóng"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 p-6">
          <div className="space-y-4">
            {ROLES.map((role, index) => (
              <div key={role} className="rounded-lg border border-border bg-muted/20 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-foreground">{role}</h3>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={captainIndex === index}
                      onChange={() => handleCaptainChange(index)}
                      disabled={isSubmitting}
                      className="size-4 rounded border-gray-300"
                    />
                    <span className="text-muted-foreground">Đội trưởng</span>
                  </label>
                </div>
                
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField
                    id={`players.${index}.gameId`}
                    label="Tên game ID"
                    error={errors.players?.[index]?.gameId?.message}
                  >
                    <input
                      {...register(`players.${index}.gameId`)}
                      type="text"
                      disabled={isSubmitting}
                      placeholder="VD: PlayerOne"
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                    />
                  </FormField>

                  <FormField
                    id={`players.${index}.fullName`}
                    label="Họ tên thật"
                    error={errors.players?.[index]?.fullName?.message}
                  >
                    <input
                      {...register(`players.${index}.fullName`)}
                      type="text"
                      disabled={isSubmitting}
                      placeholder="VD: Nguyễn Văn A"
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                    />
                  </FormField>
                </div>
              </div>
            ))}
          </div>

          {errors.players?.message && (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm text-red-600 dark:text-red-400">
              {errors.players.message}
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu đội hình'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
