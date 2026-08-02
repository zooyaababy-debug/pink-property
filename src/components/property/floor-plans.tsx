"use client";

import { useState } from "react";
import { Bath, BedDouble, Maximize2 } from "lucide-react";
import type { FloorPlan } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatArea, formatPrice } from "@/lib/format";
import { SmartImage } from "@/components/shared/smart-image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FloorPlans({
  plans,
  isRent,
}: {
  plans: FloorPlan[];
  isRent?: boolean;
}) {
  const [active, setActive] = useState(0);
  if (plans.length === 0) return null;

  const plan = plans[active];

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="text-base">Floor plans</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-wrap gap-2">
          {plans.map((p, i) => (
            <button
              key={p.label + i}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                i === active
                  ? "border-brand bg-brand text-white"
                  : "hover:border-brand/50 hover:text-brand",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-[1.2fr_1fr]">
          <SmartImage
            src={plan.image}
            alt={`${plan.label} floor plan`}
            width={800}
            height={600}
            sizes="(max-width: 640px) 100vw, 40vw"
            wrapperClassName="bg-secondary h-56 w-full rounded-xl"
            className="size-full object-contain"
          />

          <dl className="space-y-3 self-center">
            <Row
              Icon={Maximize2}
              label="Area"
              value={formatArea(plan.areaSqft)}
            />
            {plan.bedrooms > 0 && (
              <Row
                Icon={BedDouble}
                label="Bedrooms"
                value={String(plan.bedrooms)}
              />
            )}
            <Row Icon={Bath} label="Bathrooms" value={String(plan.bathrooms)} />

            <div className="bg-brand/10 rounded-xl px-4 py-3">
              <dt className="text-muted-foreground text-xs">
                {isRent ? "Monthly rent" : "Price"}
              </dt>
              <dd className="font-heading text-brand text-lg font-extrabold">
                {formatPrice(plan.price)}
                {isRent && (
                  <span className="text-muted-foreground text-xs font-medium">
                    /month
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <p className="text-muted-foreground mt-4 text-xs">
          Plans are indicative. Dimensions are confirmed against the sanctioned
          drawing before a booking is accepted.
        </p>
      </CardContent>
    </Card>
  );
}

function Row({
  Icon,
  label,
  value,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="bg-secondary flex size-8 items-center justify-center rounded-lg">
        <Icon className="text-brand size-4" />
      </span>
      <div>
        <dt className="text-muted-foreground text-xs">{label}</dt>
        <dd className="text-sm font-semibold">{value}</dd>
      </div>
    </div>
  );
}
