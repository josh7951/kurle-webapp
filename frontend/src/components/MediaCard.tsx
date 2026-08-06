import { Heart, Play } from 'lucide-react';

import type { Style } from '../types';

interface MediaCardProps {
  style: Style;
  onClick?: () => void;
}

/** Image card for the popular-styles grid; design is ready for video thumbnails. */
export function MediaCard({ style, onClick }: MediaCardProps) {
  return (
    <div className="media-card" onClick={onClick} role="button" tabIndex={0}>
      <img src={style.imageUrl} alt={style.name} loading="lazy" />
      {style.isVideo && (
        <span className="media-card-play" title="Video">
          <Play size={14} fill="currentColor" />
        </span>
      )}
      <div className="media-card-overlay">
        <span>{style.name}</span>
        <span className="is-flex is-align-items-center" style={{ gap: 3, fontWeight: 400 }}>
          <Heart size={12} fill="currentColor" />
          {style.likes >= 1000 ? `${(style.likes / 1000).toFixed(1)}k` : style.likes}
        </span>
      </div>
    </div>
  );
}
