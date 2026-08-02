import {
  BadgeCheck,
  Bell,
  Settings2,
  Sparkles,
  TrendingDown,
  Users,
} from "lucide-react";
import { NOTIFICATIONS } from "@/lib/data/dashboard";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const ICONS = {
  lead: Users,
  price: TrendingDown,
  verification: BadgeCheck,
  system: Settings2,
  match: Sparkles,
} as const;

const TONE = {
  lead: "bg-brand/10 text-brand",
  price: "bg-success/12 text-success",
  verification: "bg-success/12 text-success",
  system: "bg-muted text-muted-foreground",
  match: "bg-gold/18 text-gold-foreground dark:text-gold",
} as const;

export default function NotificationsPage() {
  const unread = NOTIFICATIONS.filter((n) => !n.read).length;

  return (
    <>
      <DashboardHeader
        title="Notifications"
        description={
          unread > 0
            ? `${unread} unread ${unread === 1 ? "update" : "updates"}`
            : "You are all caught up."
        }
        action={
          <Button variant="outline" size="sm">
            <Bell className="size-4" /> Mark all read
          </Button>
        }
      />

      <div className="space-y-3">
        {NOTIFICATIONS.map((n) => {
          const Icon = ICONS[n.kind];
          return (
            <Card
              key={n.id}
              className={cn(
                "shadow-soft transition-colors",
                !n.read && "border-brand/30 bg-brand/4",
              )}
            >
              <CardContent className="flex items-start gap-4 py-5">
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl",
                    TONE[n.kind],
                  )}
                >
                  <Icon className="size-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold">{n.title}</p>
                    {!n.read && (
                      <span className="bg-brand mt-1.5 size-2 shrink-0 rounded-full" />
                    )}
                  </div>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    {n.body}
                  </p>
                  <p className="text-muted-foreground mt-1.5 text-xs">
                    {timeAgo(n.at)}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
