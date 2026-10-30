'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface AvatarImageProps {
  src?: string | null;
  alt: string;
  name?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

export default function AvatarImage({
  src,
  alt,
  name,
  fill = true,
  width,
  height,
  className = '',
  priority = false,
}: AvatarImageProps) {
  const [error, setError] = useState(false);

  // Extract initials from name or alt
  const displayName = name || alt || 'Traveler';
  const getInitials = (str: string) => {
    const parts = str.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'TR';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const initials = getInitials(displayName);

  // If no source provided or error occurred, render graceful fallback avatar
  if (!src || error) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-sand-200 text-ink-800 font-serif font-bold select-none border border-sand-300 ${className}`}
        aria-label={displayName}
      >
        <span className="text-xs sm:text-sm tracking-wider uppercase">{initials}</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={!fill ? width : undefined}
      height={!fill ? height : undefined}
      className={className}
      priority={priority}
      unoptimized={true}
      onError={() => setError(true)}
    />
  );
}
