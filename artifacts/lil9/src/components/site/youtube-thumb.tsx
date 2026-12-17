import { useState } from 'react';
import { youtubeThumb } from '@/content';

type Props = {
  id: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
};

/**
 * YouTube thumbnail that drops to the always-present hqdefault when a video has
 * no high-res version (YouTube then serves a 120px placeholder instead of 404).
 */
export function YouTubeThumb({ id, alt, className, loading = 'lazy' }: Props) {
  const [quality, setQuality] = useState<'maxresdefault' | 'hqdefault'>('maxresdefault');
  return (
    <img
      src={youtubeThumb(id, quality)}
      alt={alt}
      loading={loading}
      decoding="async"
      className={className}
      onLoad={(e) => {
        if (quality === 'maxresdefault' && e.currentTarget.naturalWidth <= 120) setQuality('hqdefault');
      }}
      onError={() => quality === 'maxresdefault' && setQuality('hqdefault')}
    />
  );
}
