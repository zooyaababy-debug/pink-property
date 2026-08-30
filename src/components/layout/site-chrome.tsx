"use client";

import { usePathname } from "next/navigation";

/** Routes that render full-bleed, without the marketing header/footer. */
const CHROMELESS_PREFIXES = ["/virtual-tour/"];

export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const chromeless = CHROMELESS_PREFIXES.some((p) => pathname?.startsWith(p));

  if (chromeless) {
    return <main id="main">{children}</main>;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      {header}
      <main id="main" className="flex-1">
        {children}
      </main>
      {footer}
    </div>
  );
}
