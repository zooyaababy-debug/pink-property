"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BUY_BUDGETS,
  PROPERTY_TYPE_LABELS,
  RENT_BUDGETS,
  RESIDENTIAL_TYPES,
  COMMERCIAL_TYPES,
} from "@/lib/constants";
import { CITIES, localitiesFor } from "@/lib/data/cities";
import { AI_SEARCH_EXAMPLES, parseQuery } from "@/lib/ai-search";
import { searchParamsFromFilters } from "@/lib/search";
import type { ListingIntent, PropertyType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VoiceSearchButton } from "@/components/search/voice-search-button";

const TABS: { value: ListingIntent; label: string }[] = [
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
  { value: "commercial", label: "Commercial" },
  { value: "project", label: "New Projects" },
];

const ROUTE: Record<ListingIntent, string> = {
  buy: "/buy",
  rent: "/rent",
  commercial: "/commercial",
  project: "/projects",
};

export function SmartSearch({ className }: { className?: string }) {
  const router = useRouter();
  const [intent, setIntent] = useState<ListingIntent>("buy");
  const [mode, setMode] = useState<"fields" | "ai">("fields");

  const [city, setCity] = useState<string>("");
  const [locality, setLocality] = useState<string>("");
  const [type, setType] = useState<string>("");
  const [budget, setBudget] = useState<string>("");
  const [aiQuery, setAiQuery] = useState("");

  const localities = useMemo(() => localitiesFor(city), [city]);
  const budgets = intent === "rent" ? RENT_BUDGETS : BUY_BUDGETS;
  const types = intent === "commercial" ? COMMERCIAL_TYPES : RESIDENTIAL_TYPES;

  const parsed = useMemo(
    () => (aiQuery.trim().length > 2 ? parseQuery(aiQuery) : null),
    [aiQuery],
  );

  const submitFields = () => {
    if (intent === "project") {
      const sp = new URLSearchParams();
      if (city) sp.set("city", city);
      router.push(`/projects${sp.size ? `?${sp}` : ""}`);
      return;
    }

    const chosen = budgets.find((b) => b.label === budget);
    const sp = searchParamsFromFilters({
      city: city || undefined,
      localities: locality ? [locality] : undefined,
      propertyTypes: type ? [type as PropertyType] : undefined,
      minPrice: chosen?.min,
      maxPrice: chosen?.max,
    });
    router.push(`${ROUTE[intent]}${sp.size ? `?${sp}` : ""}`);
  };

  const submitAi = () => {
    if (!aiQuery.trim()) return;
    const { filters } = parseQuery(aiQuery);
    const target = ROUTE[filters.intent ?? intent] ?? "/buy";
    const sp = searchParamsFromFilters({ ...filters, intent: undefined });
    if (!sp.size) sp.set("q", aiQuery.trim());
    router.push(`${target}?${sp}`);
  };

  return (
    <div
      className={cn(
        "glass-strong shadow-soft-lg rounded-[1.65rem] p-2.5 sm:p-3",
        className,
      )}
    >
      {/* Intent tabs ---------------------------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5">
        <Tabs
          value={intent}
          onValueChange={(v) => {
            setIntent(v as ListingIntent);
            setType("");
            setBudget("");
          }}
        >
          <TabsList className="bg-background/60 h-9 rounded-full p-1">
            {TABS.map((t) => (
              <TabsTrigger
                key={t.value}
                value={t.value}
                className="data-[state=active]:bg-brand rounded-full px-3.5 text-xs font-semibold data-[state=active]:text-white sm:text-sm"
              >
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setMode(mode === "ai" ? "fields" : "ai")}
          className={cn(
            "h-9 rounded-full text-xs font-semibold",
            mode === "ai" && "text-brand bg-brand/10",
          )}
        >
          {mode === "ai" ? (
            <>
              <SlidersHorizontal className="size-4" /> Use filters
            </>
          ) : (
            <>
              <Sparkles className="size-4" /> Try AI search
            </>
          )}
        </Button>
      </div>

      {mode === "fields" ? (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.2fr_1.1fr_1.1fr_auto]">
          <Field label="City">
            <Select
              value={city}
              onValueChange={(v) => {
                setCity(v ?? "");
                setLocality("");
              }}
            >
              <SelectTrigger className="h-11 w-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent">
                <SelectValue placeholder="Select city" />
              </SelectTrigger>
              <SelectContent>
                {CITIES.map((c) => (
                  <SelectItem key={c.slug} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Locality">
            <Select value={locality} onValueChange={(v) => setLocality(v ?? "")} disabled={!city}>
              <SelectTrigger className="h-11 w-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent">
                <SelectValue placeholder={city ? "Any locality" : "Pick a city first"} />
              </SelectTrigger>
              <SelectContent>
                {localities.map((l) => (
                  <SelectItem key={l} value={l}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Property type" className={intent === "project" ? "opacity-50" : ""}>
            <Select value={type} onValueChange={(v) => setType(v ?? "")} disabled={intent === "project"}>
              <SelectTrigger className="h-11 w-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent">
                <SelectValue placeholder="Any type" />
              </SelectTrigger>
              <SelectContent>
                {types.map((t) => (
                  <SelectItem key={t} value={t}>
                    {PROPERTY_TYPE_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Budget" className={intent === "project" ? "opacity-50" : ""}>
            <Select value={budget} onValueChange={(v) => setBudget(v ?? "")} disabled={intent === "project"}>
              <SelectTrigger className="h-11 w-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent">
                <SelectValue placeholder="Any budget" />
              </SelectTrigger>
              <SelectContent>
                {budgets.map((b) => (
                  <SelectItem key={b.label} value={b.label}>
                    {b.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Button
            onClick={submitFields}
            size="lg"
            className="bg-brand-gradient hover:shadow-glow h-[3.85rem] rounded-2xl px-7 text-base font-bold text-white transition-shadow sm:col-span-2 lg:col-span-1"
          >
            <Search className="size-5" />
            Search
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="bg-background/70 focus-within:ring-brand/40 flex items-center gap-1 rounded-2xl px-3 ring-1 ring-transparent transition sm:px-4">
            <Sparkles className="text-brand size-5 shrink-0" />
            <Input
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitAi()}
              placeholder="Describe your ideal home in plain English…"
              aria-label="AI property search"
              className="h-[3.4rem] border-0 bg-transparent text-base shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
            {aiQuery && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full"
                aria-label="Clear"
                onClick={() => setAiQuery("")}
              >
                <X className="size-4" />
              </Button>
            )}
            <VoiceSearchButton onResult={setAiQuery} />
            <Button
              onClick={submitAi}
              className="bg-brand-gradient h-11 shrink-0 rounded-xl px-5 font-bold text-white"
            >
              <Search className="size-4" />
              <span className="hidden sm:inline">Search</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 px-1 pb-1">
            {parsed && parsed.understood.length > 0 ? (
              <>
                <span className="text-muted-foreground text-xs font-medium">
                  Understood:
                </span>
                {parsed.understood.map((u) => (
                  <Badge
                    key={u}
                    variant="secondary"
                    className="bg-brand/10 text-brand border-0 text-[0.7rem] font-semibold"
                  >
                    {u}
                  </Badge>
                ))}
              </>
            ) : (
              <>
                <span className="text-muted-foreground text-xs font-medium">
                  Try:
                </span>
                {AI_SEARCH_EXAMPLES.slice(0, 3).map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setAiQuery(ex)}
                    className="bg-background/60 hover:bg-brand/10 hover:text-brand rounded-full px-2.5 py-1 text-[0.7rem] font-medium transition-colors"
                  >
                    {ex}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-background/70 focus-within:ring-brand/40 rounded-2xl px-4 py-1.5 ring-1 ring-transparent transition",
        className,
      )}
    >
      <span className="text-muted-foreground block text-[0.68rem] font-bold tracking-wide uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}
