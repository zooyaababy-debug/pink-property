"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  Play,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Props {
  images: string[];
  title: string;
  virtualTourUrl?: string;
}

export function PropertyGallery({ images, title, virtualTourUrl }: Props) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  const go = useCallback(
    (dir: 1 | -1) =>
      setIndex((i) => (i + dir + images.length) % images.length),
    [images.length],
  );

  // Arrow-key navigation while the lightbox is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, go]);

  return (
    <>
      <div className="grid gap-2.5 sm:grid-cols-4 sm:grid-rows-2">
        {/* Hero image */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open photo gallery"
          className="group relative col-span-2 row-span-2 overflow-hidden rounded-2xl"
        >
          <SmartImage
            src={images[0]}
            alt={`${title} — main photo`}
            width={1200}
            height={800}
            priority
            sizes="(max-width: 640px) 100vw, 50vw"
            wrapperClassName="h-64 w-full sm:h-[26rem]"
            className="size-full transition-transform duration-700 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
          <span className="glass-strong absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold">
            <Images className="size-3.5" /> {images.length} photos
          </span>
        </button>

        {/* Thumbnails */}
        {images.slice(1, 5).map((src, i) => (
          <button
            key={src + i}
            type="button"
            onClick={() => {
              setIndex(i + 1);
              setOpen(true);
            }}
            aria-label={`Open photo ${i + 2}`}
            className="group relative hidden overflow-hidden rounded-2xl sm:block"
          >
            <SmartImage
              src={src}
              alt={`${title} — photo ${i + 2}`}
              width={600}
              height={400}
              sizes="25vw"
              wrapperClassName="h-[7.6rem] w-full sm:h-[12.6rem]"
              className="size-full transition-transform duration-700 group-hover:scale-105"
            />
            {i === 3 && images.length > 5 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-bold text-white">
                +{images.length - 5} more
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Action row */}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Expand className="size-4" /> View all photos
        </Button>
        {virtualTourUrl && (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-brand/40 text-brand"
          >
            <Link href={virtualTourUrl}>
              <Play className="size-4" /> Virtual walkthrough
            </Link>
          </Button>
        )}
        <Badge variant="secondary" className="ml-auto self-center">
          Photos verified on site
        </Badge>
      </div>

      {/* Lightbox --------------------------------------------------- */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-black/94 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Photo gallery"
          >
            <div className="flex items-center justify-between p-4 text-white">
              <p className="text-sm font-semibold">
                {index + 1} / {images.length}
                <span className="ml-3 hidden font-normal text-white/60 sm:inline">
                  {title}
                </span>
              </p>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                aria-label="Close gallery"
                className="text-white hover:bg-white/15"
              >
                <X className="size-5" />
              </Button>
            </div>

            <div className="relative flex flex-1 items-center justify-center px-3 pb-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => go(-1)}
                aria-label="Previous photo"
                className="glass-strong absolute left-4 z-10 size-11 rounded-full text-white"
              >
                <ChevronLeft className="size-5" />
              </Button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25 }}
                  className="relative h-full w-full max-w-5xl"
                >
                  <SmartImage
                    src={images[index]}
                    alt={`${title} — photo ${index + 1}`}
                    fill
                    sizes="90vw"
                    wrapperClassName="size-full rounded-xl bg-transparent"
                    className="size-full object-contain"
                  />
                </motion.div>
              </AnimatePresence>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => go(1)}
                aria-label="Next photo"
                className="glass-strong absolute right-4 z-10 size-11 rounded-full text-white"
              >
                <ChevronRight className="size-5" />
              </Button>
            </div>

            <div className="flex gap-2 overflow-x-auto p-4 no-scrollbar">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to photo ${i + 1}`}
                  className={cn(
                    "shrink-0 overflow-hidden rounded-lg ring-2 transition-all",
                    i === index ? "ring-white" : "ring-transparent opacity-55",
                  )}
                >
                  <SmartImage
                    src={src}
                    alt=""
                    width={160}
                    height={110}
                    sizes="80px"
                    wrapperClassName="h-14 w-20"
                    className="size-full"
                  />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
