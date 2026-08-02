import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Eye,
  Heart,
  MessagesSquare,
  Plus,
  TrendingUp,
  Users,
} from "lucide-react";
import { PROPERTIES, getPropertiesByIds } from "@/lib/data/properties";
import {
  LEADS,
  LEAD_SERIES,
  MESSAGES,
  MY_LISTING_IDS,
  NOTIFICATIONS,
  VIEW_SERIES,
} from "@/lib/data/dashboard";
import { formatNumber, formatPrice, timeAgo } from "@/lib/format";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Sparkline } from "@/components/dashboard/sparkline";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardOverviewPage() {
  const listings = getPropertiesByIds(MY_LISTING_IDS);
  const totalViews = listings.reduce((s, p) => s + p.views, 0);
  const newLeads = LEADS.filter((l) => l.status === "new").length;
  const unread = MESSAGES.filter((m) => m.unread).length;

  return (
    <>
      <DashboardHeader
        title="Overview"
        description="Everything happening across your listings and shortlists."
        action={
          <Button asChild className="bg-brand-gradient font-semibold text-white">
            <Link href="/add-property">
              <Plus className="size-4" /> Post a property
            </Link>
          </Button>
        }
      />

      {/* KPI cards ----------------------------------------------------- */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          Icon={Building2}
          label="Active listings"
          value={String(listings.length)}
          delta="+1 this month"
        />
        <Kpi
          Icon={Eye}
          label="Total views"
          value={formatNumber(totalViews)}
          delta="+18% vs last month"
        />
        <Kpi
          Icon={Users}
          label="New leads"
          value={String(newLeads)}
          delta={`${LEADS.length} total`}
        />
        <Kpi
          Icon={MessagesSquare}
          label="Unread messages"
          value={String(unread)}
          delta={`${MESSAGES.length} conversations`}
        />
      </div>

      {/* Charts -------------------------------------------------------- */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-base">
              Listing views
              <span className="text-success flex items-center gap-1 text-xs font-semibold">
                <TrendingUp className="size-3.5" /> +18%
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Sparkline data={VIEW_SERIES} />
            <p className="text-muted-foreground mt-3 text-xs">
              Last 12 weeks. Views spiked after you added floor plans in week 8.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-base">
              Leads generated
              <span className="text-success flex items-center gap-1 text-xs font-semibold">
                <TrendingUp className="size-3.5" /> +29%
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Sparkline data={LEAD_SERIES} variant="gold" />
            <p className="text-muted-foreground mt-3 text-xs">
              Roughly one lead for every 23 views, which is above the platform
              median of 1 in 34.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent listings ---------------------------------------------- */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold">Your listings</h2>
          <Link
            href="/dashboard/listings"
            className="text-brand flex items-center gap-1 text-sm font-semibold hover:underline"
          >
            Manage all <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {listings.slice(0, 3).map((p) => (
            <Link
              key={p.id}
              href={`/property/${p.slug}`}
              className="bg-card shadow-soft hover:shadow-soft-md flex items-center gap-4 rounded-2xl border p-3 transition-shadow"
            >
              <SmartImage
                src={p.images[0]}
                alt=""
                width={160}
                height={120}
                sizes="72px"
                wrapperClassName="size-[4.5rem] shrink-0 rounded-xl"
                className="size-full"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{p.title}</p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {p.locality}, {p.city}
                </p>
                <p className="font-heading text-brand mt-1 text-sm font-extrabold">
                  {formatPrice(p.price)}
                </p>
              </div>
              <div className="hidden shrink-0 text-right sm:block">
                <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <Eye className="size-3.5" /> {formatNumber(p.views)}
                </p>
                <Badge
                  variant="secondary"
                  className="bg-success/12 text-success mt-1.5 border-0"
                >
                  Live
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent activity ---------------------------------------------- */}
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Card className="shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Latest leads</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {LEADS.slice(0, 3).map((lead) => {
              const property = PROPERTIES.find((p) => p.id === lead.propertyId);
              return (
                <div key={lead.id} className="flex items-start gap-3">
                  <span className="bg-brand/10 text-brand flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold">
                    {lead.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{lead.name}</p>
                    <p className="text-muted-foreground line-clamp-1 text-xs">
                      {lead.message}
                    </p>
                    <p className="text-muted-foreground mt-0.5 truncate text-[0.68rem]">
                      {property?.locality} · {timeAgo(lead.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/dashboard/leads">View all leads</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {NOTIFICATIONS.slice(0, 3).map((n) => (
              <div key={n.id} className="flex items-start gap-3">
                <span
                  className={
                    n.read
                      ? "bg-muted mt-1.5 size-2 shrink-0 rounded-full"
                      : "bg-brand mt-1.5 size-2 shrink-0 rounded-full"
                  }
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-muted-foreground line-clamp-1 text-xs">
                    {n.body}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-[0.68rem]">
                    {timeAgo(n.at)}
                  </p>
                </div>
              </div>
            ))}
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/dashboard/notifications">See all</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-brand-gradient shadow-soft-lg mt-8 border-0 text-white">
        <CardContent className="flex flex-wrap items-center gap-5 py-6">
          <span className="glass flex size-12 items-center justify-center rounded-2xl">
            <Heart className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-heading text-lg font-bold">
              Upgrade to Growth for 5 featured slots
            </h3>
            <p className="mt-1 text-sm text-white/80">
              Featured listings get about 4× the views and appear above organic
              results in their locality.
            </p>
          </div>
          <Button
            asChild
            className="shrink-0 border-0 bg-white font-semibold text-[color:var(--brand)] hover:bg-white/90"
          >
            <Link href="/dashboard/membership">See plans</Link>
          </Button>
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
        <div className="flex items-start justify-between">
          <span className="bg-brand/10 text-brand flex size-10 items-center justify-center rounded-xl">
            <Icon className="size-5" />
          </span>
        </div>
        <p className="font-heading mt-4 text-2xl font-extrabold">{value}</p>
        <p className="text-muted-foreground text-xs font-medium">{label}</p>
        <p className="text-success mt-1.5 text-[0.7rem] font-semibold">{delta}</p>
      </CardContent>
    </Card>
  );
}
