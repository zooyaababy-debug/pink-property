"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeIndianRupee,
  BarChart3,
  Building2,
  FileText,
  Globe,
  HardHat,
  LayoutDashboard,
  type LucideIcon,
  Megaphone,
  PenSquare,
  ShieldCheck,
  Sparkles,
  TicketPercent,
  UserCog,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const GROUPS: { title: string; items: { href: string; label: string; Icon: LucideIcon }[] }[] = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Analytics", Icon: LayoutDashboard },
      { href: "/admin/reports", label: "Reports", Icon: BarChart3 },
    ],
  },
  {
    title: "People",
    items: [
      { href: "/admin/users", label: "Users", Icon: Users },
      { href: "/admin/agents", label: "Agents", Icon: UserCog },
      { href: "/admin/builders", label: "Builders", Icon: HardHat },
    ],
  },
  {
    title: "Inventory",
    items: [
      { href: "/admin/properties", label: "Property approval", Icon: Building2 },
      { href: "/admin/featured", label: "Featured listings", Icon: Sparkles },
    ],
  },
  {
    title: "Content & revenue",
    items: [
      { href: "/admin/blog", label: "Blog", Icon: FileText },
      { href: "/admin/ads", label: "Advertisements", Icon: Megaphone },
      { href: "/admin/payments", label: "Payments", Icon: BadgeIndianRupee },
      { href: "/admin/coupons", label: "Coupons", Icon: TicketPercent },
      { href: "/admin/site-content", label: "Site content", Icon: PenSquare },
      { href: "/admin/seo", label: "SEO settings", Icon: Globe },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="grid gap-7 lg:grid-cols-[15.5rem_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="bg-card shadow-soft rounded-2xl border p-4">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="bg-brand-gradient flex size-9 items-center justify-center rounded-xl text-white">
                <ShieldCheck className="size-4" />
              </span>
              <div>
                <p className="text-sm font-bold">Admin panel</p>
                <Badge variant="secondary" className="mt-0.5 text-[0.62rem]">
                  Superadmin
                </Badge>
              </div>
            </div>

            <nav className="space-y-4">
              {GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="text-muted-foreground mb-1.5 px-2 text-[0.65rem] font-bold tracking-wider uppercase">
                    {group.title}
                  </p>
                  <ul className="space-y-0.5">
                    {group.items.map(({ href, label, Icon }) => {
                      const active = pathname === href;
                      return (
                        <li key={href}>
                          <Link
                            href={href}
                            className={cn(
                              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                              active
                                ? "bg-brand/10 text-brand font-semibold"
                                : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                          >
                            <Icon className="size-4 shrink-0" />
                            {label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

export function AdminHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-muted-foreground mt-1.5 text-sm">{description}</p>
        )}
      </div>
      {action}
    </header>
  );
}
