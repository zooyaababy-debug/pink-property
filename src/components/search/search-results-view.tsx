"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  LayoutGrid,
  ListFilter,
  Rows3,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SORT_OPTIONS } from "@/lib/constants";
import {
  countActiveFilters,
  facetCounts,
  filtersFromSearchParams,
  searchParamsFromFilters,
  searchProperties,
} from "@/lib/search";
import type { ListingIntent, Property, PropertyFilters, SortKey } from "@/lib/types";
import { PropertyCard } from "@/components/property/property-card";
import { FilterPanel } from "@/components/search/filter-panel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { VoiceSearchButton } from "@/components/search/voice-search-button";
import { parseQuery } from "@/lib/ai-search";

interface Props {
  intent: ListingIntent;
  properties: Property[];
  heading: string;
  subheading: string;
}

export function SearchResultsView({
  intent,
  properties,
  heading,
  subheading,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filters = useMemo<PropertyFilters>(() => {
    const parsed = filtersFromSearchParams(
      Object.fromEntries(searchParams.entries()),
    );
    return { ...parsed, intent, perPage: 12 };
  }, [searchParams, intent]);

  const [queryDraft, setQueryDraft] = useState(filters.q ?? "");
  useEffect(() => setQueryDraft(filters.q ?? ""), [filters.q]);

  const apply = useCallback(
    (next: PropertyFilters) => {
      const sp = searchParamsFromFilters({ ...next, intent: undefined, page: 1 });
      router.replace(`${pathname}${sp.size ? `?${sp}` : ""}`, { scroll: false });
    },
    [pathname, router],
  );

  const goToPage = useCallback(
    (page: number) => {
      const sp = searchParamsFromFilters({ ...filters, intent: undefined, page });
      router.push(`${pathname}${sp.size ? `?${sp}` : ""}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [filters, pathname, router],
  );

  const reset = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const result = useMemo(
    () => searchProperties(filters, properties),
    [filters, properties],
  );
  const facets = useMemo(
    () => facetCounts(filters, properties),
    [filters, properties],
  );
  const activeCount = countActiveFilters({ ...filters, intent: undefined });

  const submitSearch = () => {
    const trimmed = queryDraft.trim();
    if (!trimmed) {
      apply({ ...filters, q: undefined });
      return;
    }
    // Route natural-language phrases through the parser so "3 bhk under 1 cr"
    // becomes real filters instead of a text match.
    const { filters: parsed, understood } = parseQuery(trimmed);
    apply(
      understood.length > 1
        ? { ...filters, ...parsed, intent: undefined, q: undefined }
        : { ...filters, q: trimmed },
    );
  };

  const chips = buildChips(filters);

  return (
    <div className="container-page py-8 lg:py-10">
      <header className="mb-6">
        <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
          {heading}
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm sm:text-base">
          {subheading}
        </p>
      </header>

      {/* Search + controls -------------------------------------------- */}
      <div className="bg-card shadow-soft mb-6 flex flex-col gap-3 rounded-2xl border p-3 lg:flex-row lg:items-center">
        <div className="focus-within:ring-brand/40 bg-background flex flex-1 items-center gap-1 rounded-xl border px-3 ring-1 ring-transparent transition">
          <ListFilter className="text-muted-foreground size-4 shrink-0" />
          <Input
            value={queryDraft}
            onChange={(e) => setQueryDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitSearch()}
            placeholder="Search locality, project or describe what you want…"
            aria-label="Search properties"
            className="h-11 border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          {queryDraft && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full"
              aria-label="Clear search"
              onClick={() => {
                setQueryDraft("");
                apply({ ...filters, q: undefined });
              }}
            >
              <X className="size-4" />
            </Button>
          )}
          <VoiceSearchButton
            onResult={(t) => {
              setQueryDraft(t);
              const { filters: parsed } = parseQuery(t);
              apply({ ...filters, ...parsed, intent: undefined });
            }}
          />
          <Button
            onClick={submitSearch}
            className="bg-brand-gradient my-1 h-9 rounded-lg font-semibold text-white"
          >
            Search
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-11 lg:hidden">
                <SlidersHorizontal className="size-4" />
                Filters
                {activeCount > 0 && (
                  <Badge className="bg-brand ml-1 size-5 justify-center p-0 text-[0.65rem] text-white">
                    {activeCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[20rem] overflow-y-auto p-0">
              <SheetHeader className="border-b px-4 py-3">
                <SheetTitle>Refine results</SheetTitle>
              </SheetHeader>
              <div className="p-4">
                <FilterPanel
                  intent={intent}
                  value={filters}
                  onChange={apply}
                  onReset={reset}
                  facets={facets as never}
                />
              </div>
              <div className="bg-card sticky bottom-0 border-t p-4">
                <Button
                  className="bg-brand-gradient w-full font-semibold text-white"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Show {result.total} results
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          <Select
            value={filters.sort ?? "relevance"}
            onValueChange={(v) => apply({ ...filters, sort: v as SortKey })}
          >
            <SelectTrigger className="h-11 w-[10.5rem]" aria-label="Sort results">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="bg-secondary hidden rounded-xl p-1 sm:flex">
            <button
              type="button"
              onClick={() => setLayout("grid")}
              aria-label="Grid view"
              aria-pressed={layout === "grid"}
              className={cn(
                "rounded-lg p-2 transition-colors",
                layout === "grid" && "bg-background shadow-sm",
              )}
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout("list")}
              aria-label="List view"
              aria-pressed={layout === "list"}
              className={cn(
                "rounded-lg p-2 transition-colors",
                layout === "list" && "bg-background shadow-sm",
              )}
            >
              <Rows3 className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active chips -------------------------------------------------- */}
      {chips.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => apply(chip.remove(filters))}
              className="bg-brand/10 text-brand hover:bg-brand/18 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
            >
              {chip.label}
              <X className="size-3.5" />
            </button>
          ))}
          <button
            type="button"
            onClick={reset}
            className="text-muted-foreground hover:text-destructive text-xs font-semibold underline underline-offset-2"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="grid gap-7 lg:grid-cols-[17rem_1fr] xl:grid-cols-[18.5rem_1fr]">
        {/* Desktop filters --------------------------------------------- */}
        <aside className="hidden lg:block">
          <div className="bg-card shadow-soft sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-2xl border p-4">
            <FilterPanel
              intent={intent}
              value={filters}
              onChange={apply}
              onReset={reset}
              facets={facets as never}
            />
          </div>
        </aside>

        {/* Results ------------------------------------------------------ */}
        <div>
          <div className="mb-4 flex items-baseline justify-between">
            <p className="text-muted-foreground text-sm">
              <span className="text-foreground font-bold">{result.total}</span>{" "}
              {result.total === 1 ? "property" : "properties"} found
            </p>
            {result.totalPages > 1 && (
              <p className="text-muted-foreground text-xs">
                Page {result.page} of {result.totalPages}
              </p>
            )}
          </div>

          {result.items.length === 0 ? (
            <EmptyState onReset={reset} />
          ) : (
            <div
              className={cn(
                layout === "grid"
                  ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
                  : "flex flex-col gap-5",
              )}
            >
              {result.items.map((p, i) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  layout={layout}
                  priority={i < 3}
                />
              ))}
            </div>
          )}

          {result.totalPages > 1 && (
            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              onChange={goToPage}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="bg-card flex flex-col items-center rounded-2xl border border-dashed px-6 py-16 text-center">
      <div className="bg-brand/10 text-brand mb-4 flex size-14 items-center justify-center rounded-2xl">
        <SearchX className="size-7" />
      </div>
      <h3 className="font-heading text-lg font-bold">No matching properties</h3>
      <p className="text-muted-foreground mt-2 max-w-sm text-sm">
        Nothing fits every filter you have applied. Try widening the budget or
        removing a locality — those two narrow results the most.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={onReset} variant="outline">
          Clear all filters
        </Button>
        <Button asChild className="bg-brand-gradient font-semibold text-white">
          <Link href="/add-property">Post your requirement</Link>
        </Button>
      </div>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <Button
        variant="outline"
        size="sm"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </Button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && pages[i - 1] !== p - 1 && (
            <span className="text-muted-foreground px-1">…</span>
          )}
          <button
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              "size-9 rounded-lg border text-sm font-semibold transition-colors",
              p === page
                ? "border-brand bg-brand text-white"
                : "hover:border-brand/50 hover:text-brand",
            )}
          >
            {p}
          </button>
        </span>
      ))}
      <Button
        variant="outline"
        size="sm"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}

interface Chip {
  key: string;
  label: string;
  remove: (f: PropertyFilters) => PropertyFilters;
}

function buildChips(f: PropertyFilters): Chip[] {
  const chips: Chip[] = [];
  const drop = (key: keyof PropertyFilters) => (prev: PropertyFilters) => ({
    ...prev,
    [key]: undefined,
  });

  if (f.q) chips.push({ key: "q", label: `"${f.q}"`, remove: drop("q") });
  if (f.city) chips.push({ key: "city", label: f.city, remove: drop("city") });

  for (const l of f.localities ?? [])
    chips.push({
      key: `loc-${l}`,
      label: l,
      remove: (prev) => ({
        ...prev,
        localities: (prev.localities ?? []).filter((x) => x !== l),
      }),
    });

  for (const t of f.propertyTypes ?? [])
    chips.push({
      key: `type-${t}`,
      label: t.replace(/-/g, " "),
      remove: (prev) => ({
        ...prev,
        propertyTypes: (prev.propertyTypes ?? []).filter((x) => x !== t),
      }),
    });

  for (const b of f.bedrooms ?? [])
    chips.push({
      key: `bhk-${b}`,
      label: `${b} BHK`,
      remove: (prev) => ({
        ...prev,
        bedrooms: (prev.bedrooms ?? []).filter((x) => x !== b),
      }),
    });

  if (f.minPrice || f.maxPrice)
    chips.push({
      key: "price",
      label: "Budget set",
      remove: (prev) => ({ ...prev, minPrice: undefined, maxPrice: undefined }),
    });

  if (f.minArea || f.maxArea)
    chips.push({
      key: "area",
      label: "Area set",
      remove: (prev) => ({ ...prev, minArea: undefined, maxArea: undefined }),
    });

  for (const a of f.amenities ?? [])
    chips.push({
      key: `am-${a}`,
      label: a,
      remove: (prev) => ({
        ...prev,
        amenities: (prev.amenities ?? []).filter((x) => x !== a),
      }),
    });

  if (f.reraApproved)
    chips.push({ key: "rera", label: "RERA approved", remove: drop("reraApproved") });
  if (f.verifiedOnly)
    chips.push({ key: "verified", label: "Verified", remove: drop("verifiedOnly") });

  for (const p of f.postedBy ?? [])
    chips.push({
      key: `by-${p}`,
      label: `By ${p}`,
      remove: (prev) => ({
        ...prev,
        postedBy: (prev.postedBy ?? []).filter((x) => x !== p),
      }),
    });

  return chips;
}
