"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { GitCompareArrows, X } from "lucide-react";
import { getPropertiesByIds } from "@/lib/data/properties";
import { formatPrice } from "@/lib/format";
import { useSaved } from "@/components/providers/saved-provider";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";

/** Floating tray that appears once two or more properties are queued. */
export function CompareTray() {
  const { compare, toggleCompare, clearCompare, ready } = useSaved();
  const items = ready ? getPropertiesByIds(compare) : [];

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:left-5"
        >
          <div className="glass-strong shadow-soft-lg mx-auto flex max-w-3xl items-center gap-3 rounded-2xl p-2.5">
            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto no-scrollbar">
              {items.map((p) => (
                <div
                  key={p.id}
                  className="bg-background/70 relative flex shrink-0 items-center gap-2 rounded-xl p-1.5 pr-7"
                >
                  <SmartImage
                    src={p.images[0]}
                    alt=""
                    width={80}
                    height={60}
                    wrapperClassName="size-10 rounded-lg"
                    className="size-full"
                  />
                  <div className="hidden min-w-0 sm:block">
                    <p className="max-w-[8rem] truncate text-xs font-semibold">
                      {p.locality}
                    </p>
                    <p className="text-muted-foreground text-[0.7rem]">
                      {formatPrice(p.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCompare(p.id)}
                    aria-label={`Remove ${p.title} from compare`}
                    className="hover:bg-destructive/10 hover:text-destructive absolute top-1 right-1 rounded-md p-0.5"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCompare}
                className="text-muted-foreground hidden text-xs sm:inline-flex"
              >
                Clear
              </Button>
              <Button
                asChild
                size="sm"
                disabled={items.length < 2}
                className="bg-brand-gradient font-semibold text-white"
              >
                <Link href="/compare">
                  <GitCompareArrows className="size-4" />
                  Compare ({items.length})
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
