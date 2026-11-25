import { getYouTubeEmbedUrl } from '@/shared/lib/youtube-helper';

interface YouTubeEmbedProps {
  url: string;
  title?: string;
  className?: string;
}

export const YouTubeEmbed = ({ url, title = 'Video', className }: YouTubeEmbedProps) => {
  const embedUrl = getYouTubeEmbedUrl(url);

  if (!embedUrl) {
    return (
      <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
        Invalid YouTube URL
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="relative w-full" style={{ paddingBottom: '56.25%' /* 16:9 aspect ratio */ }}>
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full rounded-lg"
          style={{ border: 0 }}
        />
      </div>
    </div>
  );
};
