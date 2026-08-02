import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/motion";

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  hrefLabel = "View all",
  align = "left",
  className,
}: Props) {
  return (
    <Reveal
      className={cn(
        "mb-8 flex flex-col gap-4 sm:mb-10",
        align === "left"
          ? "sm:flex-row sm:items-end sm:justify-between"
          : "items-center text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <span className="text-brand bg-brand/10 ring-brand/15 mb-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ring-1">
            {eyebrow}
          </span>
        )}
        <h2 className="text-2xl font-bold text-balance sm:text-3xl lg:text-[2.1rem] lg:leading-[1.15]">
          {title}
        </h2>
        {description && (
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed text-pretty sm:text-base">
            {description}
          </p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className="text-brand group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:underline"
        >
          {hrefLabel}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </Reveal>
  );
}
