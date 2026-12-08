import { CakeSlice } from 'lucide-react';
import { useState } from 'react';

interface SafeProductImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function SafeProductImage({ src, alt, title, className = '' }: SafeProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 p-6 text-center ${className}`}
        style={{
          background: 'linear-gradient(135deg, var(--bg-muted) 0%, var(--accent-soft) 100%)',
          color: 'var(--text-secondary)',
        }}
      >
        <CakeSlice className="h-8 w-8 opacity-60" strokeWidth={1.5} />
        {title && <span className="font-display text-sm font-medium">{title}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
