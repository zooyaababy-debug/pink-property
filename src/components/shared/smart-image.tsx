"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type SmartImageProps = Omit<ImageProps, "onError" | "onLoad"> & {
  /** Wrapper classes; the image itself always fills the wrapper. */
  wrapperClassName?: string;
};

/**
 * next/image with two safeguards the marketplace needs everywhere:
 * a shimmer while loading, and a brand-gradient fallback if the remote
 * asset 404s, so a dead CDN URL never leaves a broken box in the grid.
 */
export function SmartImage({
  className,
  wrapperClassName,
  alt,
  ...props
}: SmartImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );

  return (
    <span
      className={cn(
        "relative block overflow-hidden bg-muted",
        wrapperClassName,
      )}
    >
      {status !== "error" && (
        <Image
          {...props}
          alt={alt}
          className={cn(
            "object-cover transition-opacity duration-500",
            status === "loaded" ? "opacity-100" : "opacity-0",
            className,
          )}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}

      {status === "loading" && (
        <span
          aria-hidden
          className="animate-shimmer absolute inset-0 bg-[linear-gradient(100deg,transparent_20%,color-mix(in_oklch,var(--foreground)_7%,transparent)_50%,transparent_80%)]"
        />
      )}

      {status === "error" && (
        <span
          aria-hidden
          className="bg-brand-gradient absolute inset-0 flex items-center justify-center"
        >
          <span className="text-[0.7rem] font-semibold tracking-[0.2em] text-white/70 uppercase">
            Cloudaise
          </span>
        </span>
      )}
    </span>
  );
}
