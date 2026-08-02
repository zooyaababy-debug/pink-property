import type {
  Furnishing,
  PostedBy,
  PossessionStatus,
  Property,
  PropertyFilters,
  PropertyType,
  SortKey,
} from "@/lib/types";
import { PROPERTIES } from "@/lib/data/properties";

export interface SearchResult {
  items: Property[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

/**
 * The single filter engine used by every listing page, the AI/voice search
 * and the API route. Swap the `source` argument for a Supabase query when
 * you move off the seeded catalogue — the filter semantics stay identical.
 */
export function searchProperties(
  filters: PropertyFilters = {},
  source: Property[] = PROPERTIES,
): SearchResult {
  const {
    intent,
    q,
    city,
    localities,
    propertyTypes,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    minArea,
    maxArea,
    furnishing,
    possession,
    reraApproved,
    amenities,
    builderId,
    postedBy,
    verifiedOnly,
    sort = "relevance",
    page = 1,
    perPage = 12,
  } = filters;

  const needle = q?.trim().toLowerCase();

  let items = source.filter((p) => {
    if (p.status !== "approved") return false;
    if (intent && p.intent !== intent) return false;
    if (city && p.city.toLowerCase() !== city.toLowerCase()) return false;

    if (localities?.length) {
      const set = localities.map((l) => l.toLowerCase());
      if (!set.includes(p.locality.toLowerCase())) return false;
    }

    if (propertyTypes?.length && !propertyTypes.includes(p.propertyType))
      return false;

    if (typeof minPrice === "number" && p.price < minPrice) return false;
    if (typeof maxPrice === "number" && maxPrice > 0 && p.price > maxPrice)
      return false;

    if (bedrooms?.length) {
      // "5" acts as 5+
      const ok = bedrooms.some((b) => (b >= 5 ? p.bedrooms >= 5 : p.bedrooms === b));
      if (!ok) return false;
    }

    if (typeof bathrooms === "number" && bathrooms > 0 && p.bathrooms < bathrooms)
      return false;

    if (typeof minArea === "number" && p.areaSqft < minArea) return false;
    if (typeof maxArea === "number" && maxArea > 0 && p.areaSqft > maxArea)
      return false;

    if (furnishing?.length && !furnishing.includes(p.furnishing)) return false;
    if (possession?.length && !possession.includes(p.possession)) return false;
    if (reraApproved && !p.reraApproved) return false;
    if (verifiedOnly && !p.verified) return false;
    if (builderId && p.builderId !== builderId) return false;
    if (postedBy?.length && !postedBy.includes(p.postedBy)) return false;

    if (amenities?.length) {
      const owned = new Set(p.amenities);
      if (!amenities.every((a) => owned.has(a))) return false;
    }

    if (needle) {
      const haystack = [
        p.title,
        p.locality,
        p.city,
        p.address,
        p.propertyType,
        p.description,
        ...p.amenities,
      ]
        .join(" ")
        .toLowerCase();
      if (!needle.split(/\s+/).every((token) => haystack.includes(token)))
        return false;
    }

    return true;
  });

  items = sortProperties(items, sort, needle);

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;

  return {
    items: items.slice(start, start + perPage),
    total,
    page: safePage,
    perPage,
    totalPages,
  };
}

function sortProperties(
  items: Property[],
  sort: SortKey,
  needle?: string,
): Property[] {
  const copy = [...items];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "area-desc":
      return copy.sort((a, b) => b.areaSqft - a.areaSqft);
    case "popular":
      return copy.sort((a, b) => b.views - a.views);
    case "newest":
      return copy.sort(
        (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
      );
    default:
      return copy.sort((a, b) => relevance(b, needle) - relevance(a, needle));
  }
}

function relevance(p: Property, needle?: string): number {
  let score = 0;
  if (p.premium) score += 60;
  if (p.featured) score += 45;
  if (p.verified) score += 25;
  if (p.reraApproved) score += 12;
  score += Math.min(30, p.views / 400);
  if (needle && p.title.toLowerCase().includes(needle)) score += 40;
  return score;
}

/** Facet counts so the filter sidebar can show how many results each option has. */
export function facetCounts(
  filters: PropertyFilters,
  source: Property[] = PROPERTIES,
) {
  const base = source.filter(
    (p) =>
      p.status === "approved" &&
      (!filters.intent || p.intent === filters.intent) &&
      (!filters.city || p.city.toLowerCase() === filters.city.toLowerCase()),
  );

  const tally = <K extends string>(key: (p: Property) => K | K[]) => {
    const map: Record<string, number> = {};
    for (const p of base) {
      const v = key(p);
      for (const k of Array.isArray(v) ? v : [v]) map[k] = (map[k] ?? 0) + 1;
    }
    return map;
  };

  return {
    propertyType: tally<PropertyType>((p) => p.propertyType),
    furnishing: tally<Furnishing>((p) => p.furnishing),
    possession: tally<PossessionStatus>((p) => p.possession),
    postedBy: tally<PostedBy>((p) => p.postedBy),
    locality: tally((p) => p.locality),
    bedrooms: tally((p) => String(p.bedrooms)),
    amenities: tally((p) => p.amenities),
    total: base.length,
  };
}

/** Parse a URL query string into typed filters. */
export function filtersFromSearchParams(
  params: Record<string, string | string[] | undefined>,
): PropertyFilters {
  const one = (k: string) => {
    const v = params[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const many = (k: string): string[] => {
    const v = params[k];
    if (!v) return [];
    return (Array.isArray(v) ? v : v.split(",")).filter(Boolean);
  };
  const num = (k: string) => {
    const v = one(k);
    const n = v ? Number(v) : NaN;
    return Number.isFinite(n) ? n : undefined;
  };

  return {
    q: one("q") || undefined,
    city: one("city") || undefined,
    localities: many("locality"),
    propertyTypes: many("type") as PropertyType[],
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    bedrooms: many("bhk").map(Number).filter(Number.isFinite),
    bathrooms: num("bath"),
    minArea: num("minArea"),
    maxArea: num("maxArea"),
    furnishing: many("furnishing") as Furnishing[],
    possession: many("possession") as PossessionStatus[],
    reraApproved: one("rera") === "1",
    verifiedOnly: one("verified") === "1",
    amenities: many("amenity"),
    builderId: one("builder") || undefined,
    postedBy: many("postedBy") as PostedBy[],
    sort: (one("sort") as SortKey) || "relevance",
    page: num("page") ?? 1,
    perPage: num("perPage") ?? 12,
  };
}

/** Inverse of the above — used by the filter UI to push state into the URL. */
export function searchParamsFromFilters(f: PropertyFilters): URLSearchParams {
  const sp = new URLSearchParams();
  const set = (k: string, v?: string | number) => {
    if (v !== undefined && v !== "" && v !== null) sp.set(k, String(v));
  };
  const setMany = (k: string, v?: (string | number)[]) => {
    if (v?.length) sp.set(k, v.join(","));
  };

  set("q", f.q);
  set("city", f.city);
  setMany("locality", f.localities);
  setMany("type", f.propertyTypes);
  set("minPrice", f.minPrice);
  set("maxPrice", f.maxPrice);
  setMany("bhk", f.bedrooms);
  set("bath", f.bathrooms);
  set("minArea", f.minArea);
  set("maxArea", f.maxArea);
  setMany("furnishing", f.furnishing);
  setMany("possession", f.possession);
  if (f.reraApproved) sp.set("rera", "1");
  if (f.verifiedOnly) sp.set("verified", "1");
  setMany("amenity", f.amenities);
  set("builder", f.builderId);
  setMany("postedBy", f.postedBy);
  if (f.sort && f.sort !== "relevance") sp.set("sort", f.sort);
  if (f.page && f.page > 1) sp.set("page", String(f.page));

  return sp;
}

export function countActiveFilters(f: PropertyFilters): number {
  let n = 0;
  if (f.q) n++;
  if (f.city) n++;
  n += f.localities?.length ?? 0;
  n += f.propertyTypes?.length ?? 0;
  if (f.minPrice || f.maxPrice) n++;
  n += f.bedrooms?.length ?? 0;
  if (f.bathrooms) n++;
  if (f.minArea || f.maxArea) n++;
  n += f.furnishing?.length ?? 0;
  n += f.possession?.length ?? 0;
  if (f.reraApproved) n++;
  if (f.verifiedOnly) n++;
  n += f.amenities?.length ?? 0;
  n += f.postedBy?.length ?? 0;
  if (f.builderId) n++;
  return n;
}
