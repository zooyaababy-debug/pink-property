"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  GitCompareArrows,
  Heart,
  Link2,
  Printer,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/constants";
import type { Property } from "@/lib/types";
import { useSaved } from "@/components/providers/saved-provider";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/** Save / compare / share row shown under the gallery. */
export function PropertyActions({ property }: { property: Property }) {
  const { isSaved, toggleSaved, isCompared, toggleCompare, pushRecent } =
    useSaved();
  const [copied, setCopied] = useState(false);

  // Recording the view here keeps the recommendation engine fed.
  useEffect(() => {
    pushRecent(property.id);
  }, [property.id, pushRecent]);

  const url = `${SITE.url}/property/${property.slug}`;
  const text = `${property.title} — ${property.locality}, ${property.city}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const nativeShare = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: property.title, text, url });
    } catch {
      /* user dismissed the sheet */
    }
  };

  const saved = isSaved(property.id);
  const compared = isCompared(property.id);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        aria-pressed={saved}
        onClick={() => toggleSaved(property.id, property.title)}
        className={cn(saved && "border-destructive/40 text-destructive")}
      >
        <Heart className={cn("size-4", saved && "fill-destructive")} />
        {saved ? "Saved" : "Save"}
      </Button>

      <Button
        variant="outline"
        size="sm"
        aria-pressed={compared}
        onClick={() => toggleCompare(property.id, property.title)}
        className={cn(compared && "border-brand/50 text-brand")}
      >
        <GitCompareArrows className="size-4" />
        {compared ? "In compare" : "Compare"}
      </Button>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm">
            <Share2 className="size-4" /> Share
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 p-2">
          <button
            type="button"
            onClick={copy}
            className="hover:bg-accent flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm"
          >
            {copied ? (
              <Check className="text-success size-4" />
            ) : (
              <Copy className="size-4" />
            )}
            Copy link
          </button>
          <button
            type="button"
            onClick={nativeShare}
            className="hover:bg-accent flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm"
          >
            <Link2 className="size-4" /> Share via device
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
            target="_blank"
            rel="noreferrer noopener"
            className="hover:bg-accent flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm"
          >
            <Share2 className="size-4" /> WhatsApp
          </a>
          <a
            href={`mailto:?subject=${encodeURIComponent(property.title)}&body=${encodeURIComponent(`${text}\n\n${url}`)}`}
            className="hover:bg-accent flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm"
          >
            <Share2 className="size-4" /> Email
          </a>
        </PopoverContent>
      </Popover>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => window.print()}
        className="text-muted-foreground hidden sm:inline-flex"
      >
        <Printer className="size-4" /> Print
      </Button>
    </div>
  );
}
