"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { REVIEWS } from "@/lib/data/reviews";
import { cn } from "@/lib/utils";
import { SmartImage } from "@/components/shared/smart-image";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";

const PER_VIEW = 3;

export function CustomerReviews() {
  const [start, setStart] = useState(0);
  const pages = Math.ceil(REVIEWS.length / PER_VIEW);
  const page = Math.floor(start / PER_VIEW);

  const visible = REVIEWS.slice(start, start + PER_VIEW);

  const move = (dir: 1 | -1) => {
    setStart((prev) => {
      const next = prev + dir * PER_VIEW;
      if (next < 0) return (pages - 1) * PER_VIEW;
      if (next >= REVIEWS.length) return 0;
      return next;
    });
  };

  return (
    <section className="bg-secondary/40 border-y py-16 lg:py-20">
      <div className="container-page">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Customer stories"
            title="What buyers and owners tell us"
            description="Unedited feedback from people who completed a transaction on Cloudaise in the last twelve months."
            className="mb-0"
          />

          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous reviews"
              onClick={() => move(-1)}
              className="rounded-full"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next reviews"
              onClick={() => move(1)}
              className="rounded-full"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>

        <div className="relative min-h-[19rem] sm:min-h-[17rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={start}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-5 lg:grid-cols-3"
            >
              {visible.map((review) => (
                <figure
                  key={review.id}
                  className="bg-card shadow-soft relative flex h-full flex-col rounded-2xl border p-6"
                >
                  <Quote className="text-brand/15 absolute top-5 right-5 size-9" />

                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "size-4",
                          i < review.rating
                            ? "fill-gold text-gold"
                            : "text-muted-foreground/30",
                        )}
                      />
                    ))}
                  </div>

                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed">
                    {review.text}
                  </blockquote>

                  <figcaption className="mt-5 flex items-center gap-3 border-t pt-4">
                    <SmartImage
                      src={review.avatar}
                      alt=""
                      width={96}
                      height={96}
                      sizes="40px"
                      wrapperClassName="size-10 rounded-full"
                      className="size-full"
                    />
                    <div>
                      <p className="text-sm font-semibold">{review.name}</p>
                      <p className="text-muted-foreground text-xs">
                        {review.role} · {review.city}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-7 flex justify-center gap-1.5">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to review page ${i + 1}`}
              aria-current={i === page}
              onClick={() => setStart(i * PER_VIEW)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === page ? "bg-brand w-7" : "bg-border w-2.5 hover:bg-brand/40",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
