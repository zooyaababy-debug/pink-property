import Link from "next/link";
import { Crown, Eye, Sparkles, TrendingUp } from "lucide-react";
import { PROPERTIES } from "@/lib/data/properties";
import { formatNumber, formatPrice } from "@/lib/format";
import { AdminHeader } from "@/components/admin/admin-shell";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export default function AdminFeaturedPage() {
  const featured = PROPERTIES.filter((p) => p.featured || p.premium).slice(0, 8);
  const candidates = PROPERTIES.filter((p) => !p.featured && !p.premium)
    .sort((a, b) => b.views - a.views)
    .slice(0, 4);

  return (
    <>
      <AdminHeader
        title="Featured listings"
        description="Promoted placement across the home page, city landings and search results."
        action={
          <Button className="bg-brand-gradient font-semibold text-white">
            <Sparkles className="size-4" /> Add featured slot
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Active slots" value={String(featured.length)} hint="of 24 sold" />
        <Stat label="Avg. uplift" value="4.1×" hint="views vs organic" />
        <Stat label="Slot revenue" value={formatPrice(486000)} hint="this month" />
      </div>

      <div className="space-y-3">
        {featured.map((p) => (
          <Card key={p.id} className="shadow-soft">
            <CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
              <SmartImage
                src={p.images[0]}
                alt=""
                width={200}
                height={160}
                sizes="(max-width: 640px) 100vw, 6rem"
                wrapperClassName="h-28 w-full shrink-0 rounded-xl sm:size-20"
                className="size-full"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {p.premium ? (
                    <Badge className="bg-gold text-gold-foreground border-0 font-bold">
                      <Crown className="size-3" /> Premium
                    </Badge>
                  ) : (
                    <Badge className="bg-brand-gradient border-0 text-white">
                      Featured
                    </Badge>
                  )}
                  <span className="text-muted-foreground text-xs">
                    {p.locality}, {p.city}
                  </span>
                </div>
                <Link
                  href={`/property/${p.slug}`}
                  className="hover:text-brand mt-1.5 line-clamp-1 block text-sm font-semibold"
                >
                  {p.title}
                </Link>
                <p className="text-muted-foreground mt-1 flex items-center gap-4 text-xs">
                  <span className="font-heading text-brand text-sm font-extrabold">
                    {formatPrice(p.price)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="size-3.5" /> {formatNumber(p.views)}
                  </span>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="text-muted-foreground text-xs">Active</span>
                <Switch defaultChecked aria-label={`Toggle featured for ${p.title}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="font-heading mb-4 flex items-center gap-2 text-lg font-bold">
          <TrendingUp className="text-brand size-5" />
          High performers worth promoting
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {candidates.map((p) => (
            <Card key={p.id} className="shadow-soft">
              <CardContent className="flex items-center gap-3 py-4">
                <SmartImage
                  src={p.images[0]}
                  alt=""
                  width={140}
                  height={110}
                  sizes="56px"
                  wrapperClassName="size-14 shrink-0 rounded-lg"
                  className="size-full"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-medium">{p.title}</p>
                  <p className="text-muted-foreground text-xs">
                    {formatNumber(p.views)} organic views
                  </p>
                </div>
                <Button size="xs" variant="outline">
                  Promote
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card className="shadow-soft">
      <CardContent className="py-5">
        <p className="text-muted-foreground text-xs font-medium">{label}</p>
        <p className="font-heading mt-1 text-xl font-extrabold">{value}</p>
        <p className="text-muted-foreground mt-0.5 text-[0.7rem]">{hint}</p>
      </CardContent>
    </Card>
  );
}
