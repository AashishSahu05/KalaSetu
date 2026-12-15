"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  title,
  caption,
}: {
  images: string[];
  title: string;
  caption: string;
}) {
  const uniqueImages = Array.from(new Set(images.filter(Boolean)));
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSrc = uniqueImages[activeIndex] || "/images/crafts/banarasi-brocade.jpg";

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-[#DFD5BE] bg-[#163D30] aspect-[4/3]">
        <Image
          src={activeSrc}
          alt={title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {uniqueImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {uniqueImages.map((src, idx) => (
            <button
              key={src + idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer transition-all",
                idx === activeIndex
                  ? "border-[#163D30] ring-2 ring-[#C59B45]"
                  : "border-[#DFD5BE] opacity-75 hover:opacity-100"
              )}
              aria-label={`View craft image ${idx + 1}`}
            >
              <Image src={src} alt={`${title} view ${idx + 1}`} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <p className="text-xs text-[#52615B]">{caption}</p>
    </div>
  );
}
