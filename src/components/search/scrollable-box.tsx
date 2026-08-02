import { cn } from "@/lib/utils";

/** Fixed-height scroll area with a soft fade at the bottom edge. */
export function ScrollableBox({
  children,
  maxHeight = 220,
  className,
}: {
  children: React.ReactNode;
  maxHeight?: number;
  className?: string;
}) {
  return (
    <div className="relative">
      <div
        className={cn("overflow-y-auto pr-1", className)}
        style={{ maxHeight }}
      >
        {children}
      </div>
      <div className="from-card pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t to-transparent" />
    </div>
  );
}
