import { useState, useRef, useEffect } from 'react';
import { cn } from '@utils/cn';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
  aspectRatio?: 'square' | '16/9' | '9/16' | '4/3';
  objectFit?: 'cover' | 'contain' | 'fill';
}

const ASPECT_RATIOS = {
  'square': 'aspect-square',
  '16/9':   'aspect-video',
  '9/16':   'aspect-[9/16]',
  '4/3':    'aspect-[4/3]',
};

export function LazyImage({
  src,
  alt,
  className,
  fallback,
  aspectRatio,
  objectFit = 'cover',
}: LazyImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '50px' }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const objectFitClass = {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
  }[objectFit];

  return (
    <div
      ref={ref}
      className={cn(
        'relative overflow-hidden bg-surface-raised',
        aspectRatio && ASPECT_RATIOS[aspectRatio],
        className
      )}
    >
      {/* Shimmer while loading */}
      {!loaded && !error && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/3 via-white/6 to-white/3 bg-[length:200%_100%]"
          style={{ animation: 'shimmer 1.5s infinite', backgroundSize: '200% 100%' }}
        />
      )}

      {/* Actual image — only renders when in view */}
      {inView && !error && (
        <img
          src={src}
          alt={alt}
          className={cn(
            'w-full h-full transition-opacity duration-300',
            objectFitClass,
            loaded ? 'opacity-100' : 'opacity-0'
          )}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          loading="lazy"
          decoding="async"
        />
      )}

      {/* Error fallback */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center">
          {fallback ?? (
            <div className="flex flex-col items-center gap-1 text-white/20">
              <span className="text-2xl">⚽</span>
              <span className="font-mono text-2xs">No image</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}