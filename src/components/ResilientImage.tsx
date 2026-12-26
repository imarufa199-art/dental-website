import React, { useState } from 'react';
import { Waves } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  objectPosition?: string;
  priority?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  objectPosition = 'object-center',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#ECFEFF] via-[#F4FAFC] to-[#DCEBEF] text-[#0E7490] ${className}`}
      >
        <Waves className="h-8 w-8 opacity-60" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="mt-2 px-4 text-center text-xs font-medium text-[#3D5A64]">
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
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} ${objectPosition}`}
      loading={priority ? 'eager' : 'lazy'}
    />
  );
};
