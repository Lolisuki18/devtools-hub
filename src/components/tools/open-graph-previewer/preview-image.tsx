"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";

interface PreviewImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function PreviewImage({ src, alt, className }: PreviewImageProps) {
  // Derived from comparing against `src` (rather than a plain boolean) so a new
  // src automatically clears the broken state without needing a reset effect.
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const broken = erroredSrc === src;

  if (!src || broken) {
    return (
      <div className={cn("flex items-center justify-center bg-muted animate-pulse", className)}>
        <ImageOff className="size-8 text-muted-foreground/40" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setErroredSrc(src)}
      className={cn("size-full object-cover", className)}
    />
  );
}
