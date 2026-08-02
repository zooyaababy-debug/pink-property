"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Clock,
  CreditCard,
  Crown,
  Heart,
  LayoutDashboard,
  type LucideIcon,
  MessagesSquare,
  Plus,
  Building2,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { useSaved } from "@/components/providers/saved-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
  badge?: "saved" | "recent";
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "My profile", Icon: UserRound },
  { href: "/dashboard/listings", label: "My listings", Icon: Building2 },
  { href: "/dashboard/saved", label: "Saved properties", Icon: Heart, badge: "saved" },
  { href: "/dashboard/recent", label: "Recently viewed", Icon: Clock, badge: "recent" },
  { href: "/dashboard/leads", label: "Leads", Icon: Users },
  { href: "/dashboard/messages", label: "Messages", Icon: MessagesSquare },
  { href: "/dashboard/notifications", label: "Notifications", Icon: Bell },
  { href: "/dashboard/membership", label: "Membership", Icon: Crown },
  { href: "/dashboard/payments", label: "Payment history", Icon: CreditCard },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { saved, recent } = useSaved();

  const counts = { saved: saved.length, recent: recent.length };

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="grid gap-7 lg:grid-cols-[16rem_1fr] xl:grid-cols-[17rem_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          {/* Identity card ------------------------------------------- */}
          <div className="bg-brand-gradient shadow-soft-md rounded-2xl p-5 text-white">
            <div className="flex items-center gap-3">
              <Avatar className="size-12 ring-2 ring-white/40">
                <AvatarImage src={user?.photoURL} alt="" />
                <AvatarFallback className="bg-white/20 font-bold text-white">
                  {(user?.name ?? "Guest").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-bold">{user?.name ?? "Guest user"}</p>
                <p className="truncate text-xs text-white/75">
                  {user?.email || user?.phone || "Not signed in"}
                </p>
              </div>
            </div>

            {user ? (
              <Badge className="mt-4 border-0 bg-white/20 font-semibold text-white capitalize">
                {user.role} account
              </Badge>
            ) : (
              <Button
                asChild
                size="sm"
                className="mt-4 w-full border-0 bg-white font-semibold text-[color:var(--brand)] hover:bg-white/90"
              >
                <Link href="/login">Sign in to sync</Link>
              </Button>
            )}
          </div>

          <Button
            asChild
            className="bg-card text-foreground hover:bg-accent shadow-soft mt-3 w-full border font-semibold"
          >
            <Link href="/add-property">
              <Plus className="size-4" /> Post a property
            </Link>
          </Button>

          {/* Nav ------------------------------------------------------ */}
          <nav className="bg-card shadow-soft mt-3 rounded-2xl border p-2">
            <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible no-scrollbar">
              {NAV.map(({ href, label, Icon, badge }) => {
                const active = pathname === href;
                const count = badge ? counts[badge] : 0;
                return (
                  <li key={href} className="shrink-0 lg:shrink">
                    <Link
                      href={href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-brand/10 text-brand"
                          : "hover:bg-accent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="whitespace-nowrap">{label}</span>
                      {count > 0 && (
                        <span className="bg-brand ml-auto rounded-full px-1.5 py-0.5 text-[0.62rem] font-bold text-white">
                          {count}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

export function DashboardHeader({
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

/**
 * `icon` is a ReactNode rather than a component reference: server components
 * render this too, and a function prop cannot cross the server/client
 * boundary.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-card flex flex-col items-center rounded-2xl border border-dashed px-6 py-16 text-center">
      <span className="bg-brand/10 text-brand mb-4 flex size-14 items-center justify-center rounded-2xl [&_svg]:size-7">
        {icon}
      </span>
      <h3 className="font-heading text-lg font-bold">{title}</h3>
      <p className="text-muted-foreground mt-2 max-w-sm text-sm leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
