import Link from "next/link";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/constants";

const logoSecondLine = SITE.name.replace(SITE.shortName, "").trim() || "Property";

/**
 * Original brand mark: a roofline that resolves into a cloud arc, drawn as
 * a single stroke so it reads at favicon size too.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={cn("size-9", className)}
    >
      <defs>
        <linearGradient id="cp-mark" x1="4" y1="4" x2="36" y2="36">
          <stop offset="0%" stopColor="oklch(0.58 0.17 268)" />
          <stop offset="55%" stopColor="oklch(0.5 0.17 288)" />
          <stop offset="100%" stopColor="oklch(0.78 0.14 78)" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#cp-mark)" />
      <path
        d="M9 22.2 20 12l11 10.2"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.4 22.4v7.1h13.2v-7.1"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.92"
      />
      <circle cx="20" cy="26.4" r="2.3" fill="white" opacity="0.95" />
    </svg>
  );
}

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group flex items-center gap-2.5", className)}
      aria-label={`${SITE.name} home`}
    >
      <LogoMark className="size-9 shrink-0 transition-transform duration-300 group-hover:scale-105" />
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-[1.05rem] font-extrabold tracking-tight">
            {SITE.shortName}
          </span>
          <span className="text-muted-foreground text-[0.62rem] font-semibold tracking-[0.22em] uppercase">
            {logoSecondLine}
          </span>
        </span>
      )}
    </Link>
  );
}
