"use client";

import { useState } from "react";
import Image from "next/image";
import { normalizeImageUrl } from "@/lib/format";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  fallbackText?: string;
  fallbackClassName?: string;
}

export function SafeImage({
  src,
  alt,
  sizes,
  className,
  priority = false,
  fallbackText = "No image",
  fallbackClassName = "text-xs font-medium text-slate-400",
}: SafeImageProps) {
  const normalizedSrc = normalizeImageUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!normalizedSrc || failedSrc === normalizedSrc) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center px-2 text-center ${fallbackClassName}`}
      >
        <span className="line-clamp-2">{fallbackText}</span>
      </div>
    );
  }

  return (
    <Image
      src={normalizedSrc}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className={className}
      onError={() => setFailedSrc(normalizedSrc)}
    />
  );
}
