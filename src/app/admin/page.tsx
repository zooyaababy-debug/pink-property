import Link from "next/link";
import {
  ArrowUpRight,
  BadgeIndianRupee,
  Building2,
  Eye,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { PROPERTIES } from "@/lib/data/properties";
import {
  ADMIN_USERS,
  REVENUE_SERIES,
  SIGNUP_SERIES,
  TOP_CITIES,
  TRAFFIC_SERIES,
} from "@/lib/data/admin";
import { formatNumber, formatPrice } from "@/lib/format";
import { AdminHeader } from "@/components/admin/admin-shell";
import { Sparkline } from "@/components/dashboard/sparkline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminAnalyticsPage() {
  const pending = PROPERTIES.slice(0, 6);
  const monthlyRevenue = REVENUE_SERIES[REVENUE_SERIES.length - 1];

  return (
    <>
      <AdminHeader
        title="Platform analytics"
        description="Traffic, inventory, revenue and moderation queue at a glance."
        action={
          <Button variant="outline" size="sm">
            Export report
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          Icon={Eye}
          label="Weekly sessions"
          value={formatNumber(TRAFFIC_SERIES[TRAFFIC_SERIES.length - 1])}
          delta="+11.3%"
        />
        <Kpi
          Icon={Building2}
          label="Live listings"
          value={formatNumber(PROPERTIES.length * 1180)}
          delta="+2,847 this week"
        />
        <Kpi
          Icon={UserPlus}
          label="New signups"
          value={formatNumber(SIGNUP_SERIES[SIGNUP_SERIES.length - 1])}
          delta="+11.3% WoW"
        />
        <Kpi
          Icon={BadgeIndianRupee}
          label="Monthly revenue"
          value={formatPrice(monthlyRevenue)}
          delta="+8.6% MoM"
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <ChartCard title="Sessions" data={TRAFFIC_SERIES} />
        <ChartCard title="Signups" data={SIGNUP_SERIES} variant="gold" />
        <ChartCard title="Revenue" data={REVENUE_SERIES} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {/* Approval queue -------------------------------------------- */}
        <Card className="shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-base">
              Awaiting approval
              <Link
                href="/admin/properties"
                className="text-brand flex items-center gap-1 text-xs font-semibold hover:underline"
              >
                Open queue <ArrowUpRight className="size-3" />
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pending.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 border-b pb-3 last:border-0 last:pb-0"
              >
                <span className="bg-gold/18 text-gold-foreground dark:text-gold flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold">
                  {p.city.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.title}</p>
                  <p className="text-muted-foreground text-xs">
                    {formatPrice(p.price)} · by {p.postedBy}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <Button size="xs" variant="outline">
                    Reject
                  </Button>
                  <Button size="xs" className="bg-brand-gradient text-white">
                    Approve
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* City split ------------------------------------------------ */}
        <Card className="shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Inventory by city</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {TOP_CITIES.map((c) => (
              <div key={c.city}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium">{c.city}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatNumber(c.listings)}
                  </span>
                </div>
                <div className="bg-secondary h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-brand-gradient h-full rounded-full"
                    style={{ width: `${(c.share / 21) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent signups ---------------------------------------------- */}
      <Card className="shadow-soft mt-6">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-base">
            Recent signups
            <Link
              href="/admin/users"
              className="text-brand flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              All users <ArrowUpRight className="size-3" />
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {ADMIN_USERS.slice(0, 4).map((u) => (
            <div key={u.id} className="flex items-center gap-3">
              <span className="bg-brand/10 text-brand flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                {u.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{u.name}</p>
                <p className="text-muted-foreground truncate text-xs">
                  {u.email}
                </p>
              </div>
              <Badge variant="secondary" className="shrink-0 capitalize">
                {u.role}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

function Kpi({
  Icon,
  label,
  value,
  delta,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  delta: string;
}) {
  return (
    <Card className="shadow-soft">
      <CardContent className="py-5">
        <span className="bg-brand/10 text-brand flex size-10 items-center justify-center rounded-xl">
          <Icon className="size-5" />
        </span>
        <p className="font-heading mt-4 text-2xl font-extrabold">{value}</p>
        <p className="text-muted-foreground text-xs font-medium">{label}</p>
        <p className="text-success mt-1.5 flex items-center gap-1 text-[0.7rem] font-semibold">
          <TrendingUp className="size-3" /> {delta}
        </p>
      </CardContent>
    </Card>
  );
}

function ChartCard({
  title,
  data,
  variant,
}: {
  title: string;
  data: number[];
  variant?: "brand" | "gold";
}) {
  return (
    <Card className="shadow-soft">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Sparkline data={data} variant={variant} />
        <p className="text-muted-foreground mt-2 text-xs">Last 12 weeks</p>
      </CardContent>
    </Card>
  );
}
