"use client";

import { useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { normalizeImageUrl } from "@/lib/format";

interface ProductGalleryProps {
  title: string;
  imageCover: string;
  images?: string[];
}

export function ProductGallery({
  title,
  imageCover,
  images = [],
}: ProductGalleryProps) {
  const uniqueImages = Array.from(
    new Set(
      [imageCover, ...images]
        .map((src) => normalizeImageUrl(src))
        .filter((src): src is string => Boolean(src)),
    ),
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeIndex =
    selectedIndex >= 0 && selectedIndex < uniqueImages.length
      ? selectedIndex
      : 0;
  const activeImage = uniqueImages[safeIndex] ?? null;

  return (
    <div className="space-y-4">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
        <SafeImage
          src={activeImage}
          alt={title}
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-contain p-6"
          fallbackText="No product image available"
          fallbackClassName="text-sm text-slate-400"
        />
      </div>

      {uniqueImages.length > 1 && (
        <div
          className="grid grid-cols-5 gap-2.5 sm:gap-3"
          role="list"
          aria-label="Product gallery thumbnails"
        >
          {uniqueImages.map((src, index) => {
            const isSelected = index === safeIndex;
            return (
              <button
                key={src}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View image ${index + 1} of ${uniqueImages.length}`}
                aria-current={isSelected ? "true" : undefined}
                className={`relative aspect-square overflow-hidden rounded-xl border bg-slate-50 transition ${
                  isSelected
                    ? "border-emerald-600 ring-2 ring-emerald-500/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <SafeImage
                  src={src}
                  alt={`${title} thumbnail ${index + 1}`}
                  sizes="96px"
                  className="object-contain p-1.5"
                  fallbackText="No img"
                  fallbackClassName="text-[10px] text-slate-400"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
