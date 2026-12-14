import { useState } from 'react';
import { Sun } from 'lucide-react';

interface ArchitecturalImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  loading?: 'eager' | 'lazy';
}

export function ArchitecturalImage({
  src,
  alt,
  className = '',
  aspectClassName = '',
  loading = 'lazy',
}: ArchitecturalImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#14263A] p-8 text-[#F5F3ED]/80 ${aspectClassName} ${className}`}
      >
        <Sun className="mb-3 h-7 w-7 text-[#F0643B]" strokeWidth={1.5} aria-hidden="true" />
        <span className="font-mono-tech text-xs tracking-wide text-[#D7DFE5]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${aspectClassName} ${className}`}
    />
  );
}
