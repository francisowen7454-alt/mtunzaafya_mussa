import { useEffect, useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  eager?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  eager = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-variant via-light-surface-container-low to-light-surface-container text-light-primary p-4 text-center ${className}`}
      >
        <span
          className="material-symbols-outlined text-3xl text-light-primary"
          aria-hidden="true"
        >
          eco
        </span>
        {fallbackLabel && (
          <span className="font-label text-label-sm text-light-on-surface-variant line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      fetchPriority={eager ? 'high' : 'auto'}
      onError={(event) => {
        const image = event.currentTarget;
        if (!image.dataset.retry && src.startsWith('http')) {
          image.dataset.retry = '1';
          image.src = `${src}${src.includes('?') ? '&' : '?'}retry=1`;
          return;
        }
        setFailed(true);
      }}
      className={className}
    />
  );
}
