import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorState } from '@/shared/components/error-state';
import { FormField } from '@/shared/components/form-field';
import { LoadingState } from '@/shared/components/loading-state';
import { PageHeader } from '@/shared/components/page-header';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';
import { useMyTeam, useUpdateMyTeam, useUploadTeamLogo } from '../hooks/use-team';

const schema = z.object({
  name: z.string().trim().min(2).max(100), tag: z.string().trim().min(2).max(10),
  contactEmail: z.string().email(), contactPhone: z.string().min(7).max(20),
  organization: z.string().max(200).optional(), description: z.string().max(1000).optional(), logo: z.string().url().or(z.literal('')).optional(),
});
type FormValues = z.infer<typeof schema>;

export const TeamProfilePage = () => {
  const team = useMyTeam();
  const update = useUpdateMyTeam();
  const uploadLogo = useUploadTeamLogo();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });
  
  useEffect(() => { 
    if (team.data) {
      form.reset({ ...team.data, logo: team.data.logo || '' });
      setLogoPreview(team.data.logo || '');
    }
  }, [form, team.data]);
  
  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      toast.error('Chỉ chấp nhận file ảnh JPG, PNG, WebP, GIF');
      return;
    }
    
    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Kích thước ảnh tối đa 5MB');
      return;
    }
    
    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => setLogoPreview(reader.result as string);
    reader.readAsDataURL(file);
    
    // Upload to Cloudinary
    try {
      await uploadLogo.mutateAsync(file);
    } catch {
      // Error handled by mutation
      setLogoPreview(team.data?.logo || '');
    }
  };
  
  if (team.isPending) return <LoadingState />;
  if (team.isError) return <ErrorState error={team.error} onRetry={() => void team.refetch()} />;
  const lockedIdentity = team.data.profileStatus === 'approved';

  return <div className="mx-auto max-w-2xl space-y-6">
    <PageHeader title="Hồ sơ đội" description="Thông tin đội tham dự giải đấu" />
    {team.data.profileStatus === 'rejected' && team.data.rejectReason && <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">Lý do từ chối: {team.data.rejectReason}</p>}
    
    {/* Logo Upload Section */}
    <div className="rounded-xl border bg-card p-6">
      <h3 className="mb-4 text-sm font-semibold">Logo đội</h3>
      <div className="flex items-center gap-6">
        <div className="relative size-24 overflow-hidden rounded-full border-2 border-border bg-muted">
          {logoPreview ? (
            <img src={logoPreview} alt="Team logo" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-muted-foreground">
              {team.data.tag.slice(0, 2).toUpperCase()}
            </div>
          )}
          {uploadLogo.isPending && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleLogoChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadLogo.isPending}
          >
            <Upload className="size-4" />
            {uploadLogo.isPending ? 'Đang tải lên...' : 'Tải logo lên'}
          </Button>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP, GIF • Tối đa 5MB • Khuyến nghị 400x400px
          </p>
        </div>
      </div>
    </div>
    
    <form className="space-y-4 rounded-xl border bg-card p-6" onSubmit={form.handleSubmit((values) => update.mutate(values, { onSuccess: () => toast.success('Đã lưu hồ sơ đội') }))}>
      <FormField id="name" label="Tên đội" error={form.formState.errors.name?.message}><Input id="name" disabled={lockedIdentity} {...form.register('name')} /></FormField>
      <FormField id="tag" label="Tag đội" error={form.formState.errors.tag?.message}><Input id="tag" disabled={lockedIdentity} {...form.register('tag')} /></FormField>
      {lockedIdentity && <p className="text-xs text-muted-foreground">Tên và tag được khóa sau khi hồ sơ được duyệt.</p>}
      <FormField id="contactEmail" label="Email liên hệ" error={form.formState.errors.contactEmail?.message}><Input id="contactEmail" type="email" {...form.register('contactEmail')} /></FormField>
      <FormField id="contactPhone" label="Số điện thoại" error={form.formState.errors.contactPhone?.message}><Input id="contactPhone" {...form.register('contactPhone')} /></FormField>
      <FormField id="organization" label="Tổ chức / câu lạc bộ" error={form.formState.errors.organization?.message}><Input id="organization" {...form.register('organization')} /></FormField>
      <FormField id="description" label="Giới thiệu" error={form.formState.errors.description?.message}><Textarea id="description" {...form.register('description')} /></FormField>
      <Button className="w-full" type="submit" disabled={update.isPending}><Save className="size-4" />{update.isPending ? 'Đang lưu...' : 'Lưu hồ sơ'}</Button>
    </form>
  </div>;
};
