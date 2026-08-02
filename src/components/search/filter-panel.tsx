"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AMENITIES,
  BEDROOM_OPTIONS,
  COMMERCIAL_TYPES,
  FURNISHING_LABELS,
  POSSESSION_LABELS,
  POSTED_BY_LABELS,
  PRICE_BOUNDS,
  PROPERTY_TYPE_LABELS,
  RESIDENTIAL_TYPES,
} from "@/lib/constants";
import { formatCompact } from "@/lib/format";
import { localitiesFor } from "@/lib/data/cities";
import { BUILDERS } from "@/lib/data/builders";
import type {
  Furnishing,
  ListingIntent,
  PostedBy,
  PossessionStatus,
  PropertyFilters,
  PropertyType,
} from "@/lib/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider, sliderRange } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { ScrollableBox } from "@/components/search/scrollable-box";

interface Props {
  intent: ListingIntent;
  value: PropertyFilters;
  onChange: (next: PropertyFilters) => void;
  onReset: () => void;
  facets?: Record<string, Record<string, number>>;
  className?: string;
}

export function FilterPanel({
  intent,
  value,
  onChange,
  onReset,
  facets,
  className,
}: Props) {
  const bounds = PRICE_BOUNDS[intent];
  const [price, setPrice] = useState<[number, number]>([
    value.minPrice ?? bounds.min,
    value.maxPrice ?? bounds.max,
  ]);
  const [area, setArea] = useState<[number, number]>([
    value.minArea ?? 0,
    value.maxArea ?? 12000,
  ]);

  // Keep local slider state in sync when the URL changes underneath us.
  useEffect(() => {
    setPrice([value.minPrice ?? bounds.min, value.maxPrice ?? bounds.max]);
  }, [value.minPrice, value.maxPrice, bounds.min, bounds.max]);
  useEffect(() => {
    setArea([value.minArea ?? 0, value.maxArea ?? 12000]);
  }, [value.minArea, value.maxArea]);

  const types = intent === "commercial" ? COMMERCIAL_TYPES : RESIDENTIAL_TYPES;
  const localities = localitiesFor(value.city);

  const toggleIn = <T,>(list: T[] | undefined, item: T): T[] => {
    const arr = list ?? [];
    return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
  };

  const count = (group?: Record<string, number>, key?: string) =>
    group && key && group[key] ? (
      <span className="text-muted-foreground ml-auto text-[0.7rem] tabular-nums">
        {group[key]}
      </span>
    ) : null;

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div className="flex items-center justify-between px-1 pb-3">
        <h3 className="font-heading text-sm font-bold tracking-wide uppercase">
          Filters
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="text-muted-foreground hover:text-destructive h-7 text-xs"
        >
          <RotateCcw className="size-3.5" /> Reset
        </Button>
      </div>

      <Accordion
        multiple
        defaultValue={["budget", "type", "beds", "locality"]}
        className="flex-1"
      >
        {/* Budget ---------------------------------------------------- */}
        <AccordionItem value="budget">
          <AccordionTrigger className="text-sm font-semibold">
            Budget
          </AccordionTrigger>
          <AccordionContent className="space-y-4 px-1 pt-1">
            <Slider
              value={price}
              min={bounds.min}
              max={bounds.max}
              step={bounds.step}
              onValueChange={(v) => setPrice(sliderRange(v))}
              onValueCommitted={(v) => {
                const [min, max] = sliderRange(v);
                onChange({
                  ...value,
                  minPrice: min > bounds.min ? min : undefined,
                  maxPrice: max < bounds.max ? max : undefined,
                });
              }}
              aria-label="Budget range"
            />
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="bg-secondary rounded-md px-2 py-1">
                ₹{formatCompact(price[0])}
              </span>
              <span className="text-muted-foreground">to</span>
              <span className="bg-secondary rounded-md px-2 py-1">
                ₹{formatCompact(price[1])}
                {price[1] >= bounds.max && "+"}
              </span>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Property type --------------------------------------------- */}
        <AccordionItem value="type">
          <AccordionTrigger className="text-sm font-semibold">
            Property type
          </AccordionTrigger>
          <AccordionContent className="space-y-2.5 px-1 pt-1">
            {types.map((t) => (
              <CheckRow
                key={t}
                id={`type-${t}`}
                label={PROPERTY_TYPE_LABELS[t]}
                checked={value.propertyTypes?.includes(t) ?? false}
                onChange={() =>
                  onChange({
                    ...value,
                    propertyTypes: toggleIn<PropertyType>(value.propertyTypes, t),
                  })
                }
                suffix={count(facets?.propertyType, t)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Bedrooms / bathrooms -------------------------------------- */}
        {intent !== "commercial" && (
          <AccordionItem value="beds">
            <AccordionTrigger className="text-sm font-semibold">
              Bedrooms & bathrooms
            </AccordionTrigger>
            <AccordionContent className="space-y-4 px-1 pt-1">
              <div className="flex flex-wrap gap-2">
                {BEDROOM_OPTIONS.map((b) => {
                  const active = value.bedrooms?.includes(b) ?? false;
                  return (
                    <button
                      key={b}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onChange({
                          ...value,
                          bedrooms: toggleIn<number>(value.bedrooms, b),
                        })
                      }
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                        active
                          ? "border-brand bg-brand text-white"
                          : "hover:border-brand/50 hover:text-brand",
                      )}
                    >
                      {b === 5 ? "5+ BHK" : `${b} BHK`}
                    </button>
                  );
                })}
              </div>

              <div>
                <Label className="text-muted-foreground mb-2 block text-xs font-semibold">
                  Minimum bathrooms
                </Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map((b) => (
                    <button
                      key={b}
                      type="button"
                      aria-pressed={value.bathrooms === b}
                      onClick={() =>
                        onChange({
                          ...value,
                          bathrooms: value.bathrooms === b ? undefined : b,
                        })
                      }
                      className={cn(
                        "size-9 rounded-lg border text-xs font-semibold transition-colors",
                        value.bathrooms === b
                          ? "border-brand bg-brand text-white"
                          : "hover:border-brand/50",
                      )}
                    >
                      {b}+
                    </button>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Area ------------------------------------------------------- */}
        <AccordionItem value="area">
          <AccordionTrigger className="text-sm font-semibold">
            Area (sq.ft)
          </AccordionTrigger>
          <AccordionContent className="space-y-4 px-1 pt-1">
            <Slider
              value={area}
              min={0}
              max={12000}
              step={50}
              onValueChange={(v) => setArea(sliderRange(v))}
              onValueCommitted={(v) => {
                const [min, max] = sliderRange(v);
                onChange({
                  ...value,
                  minArea: min > 0 ? min : undefined,
                  maxArea: max < 12000 ? max : undefined,
                });
              }}
              aria-label="Area range"
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                inputMode="numeric"
                aria-label="Minimum area"
                value={area[0] || ""}
                placeholder="Min"
                onChange={(e) => setArea([Number(e.target.value) || 0, area[1]])}
                onBlur={() =>
                  onChange({ ...value, minArea: area[0] || undefined })
                }
                className="h-9 text-xs"
              />
              <Input
                type="number"
                inputMode="numeric"
                aria-label="Maximum area"
                value={area[1] === 12000 ? "" : area[1]}
                placeholder="Max"
                onChange={(e) =>
                  setArea([area[0], Number(e.target.value) || 12000])
                }
                onBlur={() =>
                  onChange({
                    ...value,
                    maxArea: area[1] < 12000 ? area[1] : undefined,
                  })
                }
                className="h-9 text-xs"
              />
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Locality --------------------------------------------------- */}
        {localities.length > 0 && (
          <AccordionItem value="locality">
            <AccordionTrigger className="text-sm font-semibold">
              Locality
            </AccordionTrigger>
            <AccordionContent className="px-1 pt-1">
              <ScrollableBox maxHeight={200}>
                <div className="space-y-2.5">
                  {localities.map((l) => (
                    <CheckRow
                      key={l}
                      id={`loc-${l}`}
                      label={l}
                      checked={value.localities?.includes(l) ?? false}
                      onChange={() =>
                        onChange({
                          ...value,
                          localities: toggleIn(value.localities, l),
                        })
                      }
                      suffix={count(facets?.locality, l)}
                    />
                  ))}
                </div>
              </ScrollableBox>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Furnishing ------------------------------------------------- */}
        <AccordionItem value="furnishing">
          <AccordionTrigger className="text-sm font-semibold">
            Furnishing
          </AccordionTrigger>
          <AccordionContent className="space-y-2.5 px-1 pt-1">
            {(Object.keys(FURNISHING_LABELS) as Furnishing[]).map((f) => (
              <CheckRow
                key={f}
                id={`furn-${f}`}
                label={FURNISHING_LABELS[f]}
                checked={value.furnishing?.includes(f) ?? false}
                onChange={() =>
                  onChange({
                    ...value,
                    furnishing: toggleIn<Furnishing>(value.furnishing, f),
                  })
                }
                suffix={count(facets?.furnishing, f)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Possession ------------------------------------------------- */}
        <AccordionItem value="possession">
          <AccordionTrigger className="text-sm font-semibold">
            Possession status
          </AccordionTrigger>
          <AccordionContent className="space-y-2.5 px-1 pt-1">
            {(Object.keys(POSSESSION_LABELS) as PossessionStatus[]).map((p) => (
              <CheckRow
                key={p}
                id={`poss-${p}`}
                label={POSSESSION_LABELS[p]}
                checked={value.possession?.includes(p) ?? false}
                onChange={() =>
                  onChange({
                    ...value,
                    possession: toggleIn<PossessionStatus>(value.possession, p),
                  })
                }
                suffix={count(facets?.possession, p)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Posted by -------------------------------------------------- */}
        <AccordionItem value="postedBy">
          <AccordionTrigger className="text-sm font-semibold">
            Posted by
          </AccordionTrigger>
          <AccordionContent className="space-y-2.5 px-1 pt-1">
            {(Object.keys(POSTED_BY_LABELS) as PostedBy[]).map((p) => (
              <CheckRow
                key={p}
                id={`by-${p}`}
                label={POSTED_BY_LABELS[p]}
                checked={value.postedBy?.includes(p) ?? false}
                onChange={() =>
                  onChange({
                    ...value,
                    postedBy: toggleIn<PostedBy>(value.postedBy, p),
                  })
                }
                suffix={count(facets?.postedBy, p)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Builder ---------------------------------------------------- */}
        <AccordionItem value="builder">
          <AccordionTrigger className="text-sm font-semibold">
            Builder
          </AccordionTrigger>
          <AccordionContent className="space-y-2.5 px-1 pt-1">
            {BUILDERS.map((b) => (
              <CheckRow
                key={b.id}
                id={`bld-${b.id}`}
                label={b.name}
                checked={value.builderId === b.id}
                onChange={() =>
                  onChange({
                    ...value,
                    builderId: value.builderId === b.id ? undefined : b.id,
                  })
                }
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Amenities -------------------------------------------------- */}
        <AccordionItem value="amenities">
          <AccordionTrigger className="text-sm font-semibold">
            Amenities
          </AccordionTrigger>
          <AccordionContent className="px-1 pt-1">
            <ScrollableBox maxHeight={220}>
              <div className="space-y-2.5">
                {AMENITIES.map((a) => (
                  <CheckRow
                    key={a}
                    id={`am-${a}`}
                    label={a}
                    checked={value.amenities?.includes(a) ?? false}
                    onChange={() =>
                      onChange({
                        ...value,
                        amenities: toggleIn(value.amenities, a as string),
                      })
                    }
                    suffix={count(facets?.amenities, a)}
                  />
                ))}
              </div>
            </ScrollableBox>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Toggles ------------------------------------------------------ */}
      <div className="mt-4 space-y-3 border-t pt-4">
        <ToggleRow
          id="rera"
          label="RERA approved only"
          checked={value.reraApproved ?? false}
          onChange={(v) => onChange({ ...value, reraApproved: v || undefined })}
        />
        <ToggleRow
          id="verified"
          label="Verified listings only"
          checked={value.verifiedOnly ?? false}
          onChange={(v) => onChange({ ...value, verifiedOnly: v || undefined })}
        />
        <ToggleRow
          id="ready"
          label="Ready to move"
          checked={value.possession?.includes("ready-to-move") ?? false}
          onChange={(v) =>
            onChange({
              ...value,
              possession: v
                ? [...(value.possession ?? []), "ready-to-move"]
                : (value.possession ?? []).filter((p) => p !== "ready-to-move"),
            })
          }
        />
      </div>
    </div>
  );
}

function CheckRow({
  id,
  label,
  checked,
  onChange,
  suffix,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: () => void;
  suffix?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <Checkbox id={id} checked={checked} onCheckedChange={onChange} />
      <Label
        htmlFor={id}
        className="flex-1 cursor-pointer text-sm font-normal"
      >
        {label}
      </Label>
      {suffix}
    </div>
  );
}

function ToggleRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor={id} className="cursor-pointer text-sm font-normal">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
