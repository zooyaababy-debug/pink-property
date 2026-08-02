import {
  ArrowUpDown,
  Bath,
  BedDouble,
  Building2,
  CalendarClock,
  Compass,
  Layers,
  Maximize2,
  Ruler,
  Sofa,
  Wallet,
} from "lucide-react";
import type { Property } from "@/lib/types";
import {
  FURNISHING_LABELS,
  POSSESSION_LABELS,
  PROPERTY_TYPE_LABELS,
} from "@/lib/constants";
import { formatArea, formatDate, formatINR, formatNumber } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PropertyOverview({ property: p }: { property: Property }) {
  const rows: { Icon: React.ComponentType<{ className?: string }>; label: string; value: string }[] =
    [
      {
        Icon: Building2,
        label: "Property type",
        value: PROPERTY_TYPE_LABELS[p.propertyType],
      },
      { Icon: Maximize2, label: "Built-up area", value: formatArea(p.areaSqft) },
      ...(p.carpetAreaSqft
        ? [
            {
              Icon: Ruler,
              label: "Carpet area",
              value: formatArea(p.carpetAreaSqft),
            },
          ]
        : []),
      ...(p.bedrooms > 0
        ? [{ Icon: BedDouble, label: "Bedrooms", value: String(p.bedrooms) }]
        : []),
      { Icon: Bath, label: "Bathrooms", value: String(p.bathrooms) },
      ...(p.balconies > 0
        ? [{ Icon: ArrowUpDown, label: "Balconies", value: String(p.balconies) }]
        : []),
      ...(p.totalFloors > 0
        ? [
            {
              Icon: Layers,
              label: "Floor",
              value: `${p.floor === 0 ? "Ground" : p.floor} of ${p.totalFloors}`,
            },
          ]
        : []),
      { Icon: Compass, label: "Facing", value: p.facing },
      {
        Icon: Sofa,
        label: "Furnishing",
        value: FURNISHING_LABELS[p.furnishing],
      },
      {
        Icon: CalendarClock,
        label: "Possession",
        value: p.possessionDate
          ? `${POSSESSION_LABELS[p.possession]} · ${formatDate(p.possessionDate)}`
          : POSSESSION_LABELS[p.possession],
      },
      ...(p.ageYears > 0
        ? [
            {
              Icon: CalendarClock,
              label: "Age of property",
              value: `${p.ageYears} year${p.ageYears > 1 ? "s" : ""}`,
            },
          ]
        : []),
      ...(p.pricePerSqft
        ? [
            {
              Icon: Wallet,
              label: "Rate",
              value: `₹${formatNumber(p.pricePerSqft)} / sq.ft`,
            },
          ]
        : []),
      ...(p.maintenanceMonthly
        ? [
            {
              Icon: Wallet,
              label: "Maintenance",
              value: `${formatINR(p.maintenanceMonthly)} / month`,
            },
          ]
        : []),
      ...(p.securityDeposit
        ? [
            {
              Icon: Wallet,
              label: "Security deposit",
              value: formatINR(p.securityDeposit),
            },
          ]
        : []),
      ...(p.reraId
        ? [{ Icon: Building2, label: "RERA ID", value: p.reraId }]
        : []),
    ];

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="text-base">Property overview</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {rows.map((row) => (
            <div key={row.label} className="flex items-start gap-3">
              <span className="bg-brand/10 text-brand mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg">
                <row.Icon className="size-4" />
              </span>
              <div className="min-w-0">
                <dt className="text-muted-foreground text-xs">{row.label}</dt>
                <dd className="text-sm font-semibold break-words">
                  {row.value}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-6 border-t pt-5">
          <h3 className="mb-2 text-sm font-bold">About this property</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {p.description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
