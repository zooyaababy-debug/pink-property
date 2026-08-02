"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Pause,
  Play,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatArea, formatPrice } from "@/lib/format";
import type { Property } from "@/lib/types";
import { Button } from "@/components/ui/button";

const ROOM_LABELS = [
  "Living room",
  "Master bedroom",
  "Kitchen",
  "Balcony view",
  "Second bedroom",
  "Bathroom",
  "Dining area",
  "Entrance",
];

const SLIDE_SECONDS = 6;

/**
 * A guided walkthrough built from the listing's own photos — slow pan/zoom
 * per frame (a "Ken Burns" effect) with auto-advance and room labels, so it
 * reads as a tour rather than a static gallery. Swap the image source for a
 * real 360°/Matterport embed later without changing this shell.
 */
export function VirtualTour({ property }: { property: Property }) {
  const images = property.images.length ? property.images : [];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const total = images.length;

  const goTo = useCallback(
    (i: number) => {
      setIndex(((i % total) + total) % total);
      setProgress(0);
      startRef.current = performance.now();
    },
    [total],
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Auto-advance loop, driven by rAF so the progress ring stays smooth.
  useEffect(() => {
    if (!playing || total <= 1) return;
    startRef.current = performance.now();

    const tick = (t: number) => {
      const elapsed = (t - startRef.current) / 1000;
      const pct = Math.min(1, elapsed / SLIDE_SECONDS);
      setProgress(pct);
      if (pct >= 1) {
        setIndex((i) => (i + 1) % total);
        startRef.current = t;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, total]);

  // Keyboard navigation.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
      setFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setFullscreen(false);
    }
  };

  if (total === 0) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-black text-white">
        <p>No photos available for this tour yet.</p>
      </div>
    );
  }

  // Alternate zoom direction per slide so consecutive frames don't feel identical.
  const zoomIn = index % 2 === 0;

  return (
    <div ref={containerRef} className="relative h-dvh w-full overflow-hidden bg-black">
      <AnimatePresence mode="sync">
        <motion.div
          key={index}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          <motion.img
            src={images[index]}
            alt={`${property.title} — ${ROOM_LABELS[index % ROOM_LABELS.length]}`}
            className="size-full object-cover"
            initial={{ scale: zoomIn ? 1 : 1.16 }}
            animate={{ scale: zoomIn ? 1.16 : 1 }}
            transition={{ duration: SLIDE_SECONDS, ease: "linear" }}
          />
        </motion.div>
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/60" />

      {/* Top bar ------------------------------------------------------- */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-6">
        <div className="glass-strong rounded-2xl px-4 py-2.5 text-white">
          <p className="text-[0.65rem] font-semibold tracking-wide text-white/70 uppercase">
            Virtual walkthrough
          </p>
          <p className="line-clamp-1 max-w-[16rem] text-sm font-bold sm:max-w-sm">
            {property.title}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="glass-strong border-0 text-white hover:bg-white/25"
          >
            {fullscreen ? (
              <Minimize className="size-4" />
            ) : (
              <Maximize className="size-4" />
            )}
          </Button>
          <Button
            asChild
            variant="ghost"
            size="icon"
            aria-label="Exit tour"
            className="glass-strong border-0 text-white hover:bg-white/25"
          >
            <Link href={`/property/${property.slug}`}>
              <X className="size-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Room label ------------------------------------------------------ */}
      <motion.div
        key={`label-${index}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="absolute top-1/2 left-4 -translate-y-1/2 sm:left-8"
      >
        <span className="glass-strong rounded-full px-4 py-2 text-sm font-semibold text-white">
          {ROOM_LABELS[index % ROOM_LABELS.length]}
        </span>
      </motion.div>

      {/* Bottom controls ------------------------------------------------- */}
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between text-white">
          <div>
            <p className="font-heading text-xl font-extrabold sm:text-2xl">
              {formatPrice(property.price)}
              {property.intent === "rent" && (
                <span className="text-sm font-medium text-white/70">/mo</span>
              )}
            </p>
            <p className="text-xs text-white/75">
              {formatArea(property.areaSqft)} · {property.locality}, {property.city}
            </p>
          </div>
          <Button
            asChild
            className="bg-brand-gradient hidden font-semibold text-white sm:inline-flex"
          >
            <Link href={`/property/${property.slug}`}>View full listing</Link>
          </Button>
        </div>

        {/* Progress dots */}
        <div className="mb-3 flex gap-1.5">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to photo ${i + 1}`}
              className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/25"
            >
              {i === index && (
                <span
                  className="bg-brand-gradient absolute inset-y-0 left-0 rounded-full"
                  style={{ width: `${progress * 100}%` }}
                />
              )}
              {i < index && <span className="absolute inset-0 bg-white/70" />}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={prev}
            aria-label="Previous"
            className="glass-strong border-0 text-white hover:bg-white/25"
          >
            <ChevronLeft className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause tour" : "Play tour"}
            className={cn(
              "glass-strong size-12 border-0 text-white hover:bg-white/25",
            )}
          >
            {playing ? (
              <Pause className="size-5" />
            ) : (
              <Play className="size-5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={next}
            aria-label="Next"
            className="glass-strong border-0 text-white hover:bg-white/25"
          >
            <ChevronRight className="size-5" />
          </Button>
        </div>

        <p className="mt-3 text-center text-[0.68rem] text-white/50">
          {index + 1} / {total} · Space to pause · Arrow keys to navigate
        </p>
      </div>
    </div>
  );
}
