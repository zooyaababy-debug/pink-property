import type {
  Furnishing,
  ListingIntent,
  PossessionStatus,
  Property,
  PropertyFilters,
  PropertyType,
} from "@/lib/types";
import { AMENITIES, PROPERTY_TYPE_LABELS } from "@/lib/constants";
import { CITIES } from "@/lib/data/cities";
import { PROPERTIES } from "@/lib/data/properties";

/**
 * Natural-language query parser for the AI / voice search box.
 * Runs entirely client-side and deterministically, so search works with no
 * API key. If NEXT_PUBLIC_AI_SEARCH_ENDPOINT is set, `parseQuery` can be
 * swapped for a remote call without changing any caller.
 */

const CRORE = 10_000_000;
const LAKH = 100_000;

export interface ParsedQuery {
  filters: PropertyFilters;
  /** Human-readable list of what was understood, shown back to the user. */
  understood: string[];
}

export function parseQuery(raw: string): ParsedQuery {
  const q = raw.toLowerCase().trim();
  const filters: PropertyFilters = {};
  const understood: string[] = [];

  // Intent ---------------------------------------------------------------
  let intent: ListingIntent | undefined;
  if (/\b(rent|rental|lease|tenant|pg)\b/.test(q)) intent = "rent";
  else if (/\b(office|shop|showroom|warehouse|commercial|retail|co-?working)\b/.test(q))
    intent = "commercial";
  else if (/\b(buy|sale|purchase|resale|invest)\b/.test(q)) intent = "buy";
  if (intent) {
    filters.intent = intent;
    understood.push(intent === "rent" ? "For rent" : intent === "commercial" ? "Commercial" : "For sale");
  }

  // City -----------------------------------------------------------------
  const city = CITIES.find(
    (c) =>
      q.includes(c.name.toLowerCase()) ||
      (c.slug === "bangalore" && q.includes("bengaluru")) ||
      (c.slug === "gurugram" && q.includes("gurgaon")),
  );
  if (city) {
    filters.city = city.name;
    understood.push(`in ${city.name}`);

    const locality = city.popularLocalities.find((l) =>
      q.includes(l.toLowerCase()),
    );
    if (locality) {
      filters.localities = [locality];
      understood.push(locality);
    }
  } else {
    // locality mentioned without a city
    for (const c of CITIES) {
      const hit = c.popularLocalities.find((l) => q.includes(l.toLowerCase()));
      if (hit) {
        filters.city = c.name;
        filters.localities = [hit];
        understood.push(`${hit}, ${c.name}`);
        break;
      }
    }
  }

  // Bedrooms -------------------------------------------------------------
  const bhk = q.match(/(\d)\s*(?:bhk|bed|bedroom|br)\b/);
  if (bhk) {
    const n = Number(bhk[1]);
    filters.bedrooms = [n];
    understood.push(`${n} BHK`);
  } else if (/\bstudio\b/.test(q)) {
    filters.propertyTypes = ["studio"];
    understood.push("Studio");
  }

  // Property type --------------------------------------------------------
  const typeEntry = (Object.entries(PROPERTY_TYPE_LABELS) as [PropertyType, string][]).find(
    ([key, label]) =>
      q.includes(label.toLowerCase()) ||
      q.includes(key.replace(/-/g, " ")) ||
      (key === "apartment" && /\bflat\b/.test(q)) ||
      (key === "independent-house" && /\bhouse\b/.test(q)),
  );
  if (typeEntry) {
    filters.propertyTypes = [...(filters.propertyTypes ?? []), typeEntry[0]];
    understood.push(typeEntry[1]);
  }

  // Budget ---------------------------------------------------------------
  const budget = parseBudget(q);
  if (budget) {
    if (budget.min !== undefined) filters.minPrice = budget.min;
    if (budget.max !== undefined) filters.maxPrice = budget.max;
    understood.push(budget.label);
  }

  // Area -----------------------------------------------------------------
  const area = q.match(/(\d{3,5})\s*(?:sq\.?\s?ft|sqft|square feet)/);
  if (area) {
    filters.minArea = Number(area[1]);
    understood.push(`${area[1]}+ sq.ft`);
  }

  // Furnishing -----------------------------------------------------------
  const furnishing: Furnishing[] = [];
  if (/\bfully[\s-]?furnished\b/.test(q)) furnishing.push("fully-furnished");
  else if (/\bsemi[\s-]?furnished\b/.test(q)) furnishing.push("semi-furnished");
  else if (/\bunfurnished\b/.test(q)) furnishing.push("unfurnished");
  if (furnishing.length) {
    filters.furnishing = furnishing;
    understood.push(furnishing[0].replace("-", " "));
  }

  // Possession -----------------------------------------------------------
  const possession: PossessionStatus[] = [];
  if (/\bready[\s-]?to[\s-]?move\b|\bready possession\b/.test(q))
    possession.push("ready-to-move");
  if (/\bunder[\s-]?construction\b/.test(q)) possession.push("under-construction");
  if (/\bnew[\s-]?launch\b/.test(q)) possession.push("new-launch");
  if (possession.length) {
    filters.possession = possession;
    understood.push(possession.map((p) => p.replace(/-/g, " ")).join(", "));
  }

  // Flags ----------------------------------------------------------------
  if (/\brera\b/.test(q)) {
    filters.reraApproved = true;
    understood.push("RERA approved");
  }
  if (/\bverified\b/.test(q)) {
    filters.verifiedOnly = true;
    understood.push("Verified only");
  }
  if (/\bowner\b|\bno broker\b|\bdirect owner\b/.test(q)) {
    filters.postedBy = ["owner"];
    understood.push("Owner listings");
  }

  // Amenities ------------------------------------------------------------
  const amenities = AMENITIES.filter((a) => q.includes(a.toLowerCase()));
  const shorthand: Record<string, string> = {
    pool: "Swimming Pool",
    gym: "Gymnasium",
    parking: "Covered Parking",
    "pet friendly": "Pet Friendly",
    lift: "Lift",
    security: "24x7 Security",
  };
  for (const [needle, amenity] of Object.entries(shorthand)) {
    if (q.includes(needle) && !amenities.includes(amenity as never))
      amenities.push(amenity as never);
  }
  if (amenities.length) {
    filters.amenities = [...amenities];
    understood.push(amenities.join(", "));
  }

  // Whatever we could not classify becomes free text.
  if (understood.length === 0 && raw.trim()) {
    filters.q = raw.trim();
    understood.push(`"${raw.trim()}"`);
  }

  return { filters, understood };
}

function parseBudget(
  q: string,
): { min?: number; max?: number; label: string } | null {
  const unit = (u?: string) =>
    u?.startsWith("cr") ? CRORE : u?.startsWith("l") ? LAKH : u?.startsWith("k") ? 1_000 : 1;

  const between = q.match(
    /(?:between\s*)?(\d+(?:\.\d+)?)\s*(cr|crore|l|lakh|lac|k)?\s*(?:-|to|and)\s*(\d+(?:\.\d+)?)\s*(cr|crore|l|lakh|lac|k)?/,
  );
  if (between) {
    const maxUnit = unit(between[4]);
    const minUnit = unit(between[2] ?? between[4]);
    return {
      min: Number(between[1]) * minUnit,
      max: Number(between[3]) * maxUnit,
      label: `₹${between[1]}${between[2] ?? between[4] ?? ""} – ₹${between[3]}${between[4] ?? ""}`,
    };
  }

  const under = q.match(
    /(?:under|below|less than|upto|up to|max|budget)\s*(?:rs\.?|₹)?\s*(\d+(?:\.\d+)?)\s*(cr|crore|l|lakh|lac|k)?/,
  );
  if (under) {
    return {
      max: Number(under[1]) * unit(under[2]),
      label: `Under ₹${under[1]}${under[2] ?? ""}`,
    };
  }

  const above = q.match(
    /(?:above|over|more than|minimum|min)\s*(?:rs\.?|₹)?\s*(\d+(?:\.\d+)?)\s*(cr|crore|l|lakh|lac|k)?/,
  );
  if (above) {
    return {
      min: Number(above[1]) * unit(above[2]),
      label: `Above ₹${above[1]}${above[2] ?? ""}`,
    };
  }

  return null;
}

/* ------------------------------------------------------------------ *
 * Recommendation engine — content-based scoring against what the user
 * has saved and recently viewed. No server round trip needed.
 * ------------------------------------------------------------------ */

export function recommendProperties(
  signalIds: string[],
  limit = 6,
  source: Property[] = PROPERTIES,
): Property[] {
  const signals = source.filter((p) => signalIds.includes(p.id));
  if (signals.length === 0) {
    return [...source]
      .filter((p) => p.premium || p.featured)
      .sort((a, b) => b.views - a.views)
      .slice(0, limit);
  }

  const avgPrice =
    signals.reduce((s, p) => s + p.price, 0) / signals.length;
  const cities = new Set(signals.map((p) => p.city));
  const localities = new Set(signals.map((p) => p.locality));
  const types = new Set(signals.map((p) => p.propertyType));
  const intents = new Set(signals.map((p) => p.intent));
  const beds = new Set(signals.map((p) => p.bedrooms));
  const amenityWeight = new Map<string, number>();
  for (const p of signals)
    for (const a of p.amenities)
      amenityWeight.set(a, (amenityWeight.get(a) ?? 0) + 1);

  return source
    .filter((p) => !signalIds.includes(p.id) && p.status === "approved")
    .map((p) => {
      let score = 0;
      if (intents.has(p.intent)) score += 30;
      if (cities.has(p.city)) score += 22;
      if (localities.has(p.locality)) score += 18;
      if (types.has(p.propertyType)) score += 14;
      if (beds.has(p.bedrooms)) score += 10;

      const priceGap = Math.abs(p.price - avgPrice) / Math.max(avgPrice, 1);
      score += Math.max(0, 24 - priceGap * 40);

      for (const a of p.amenities) score += (amenityWeight.get(a) ?? 0) * 1.2;

      if (p.verified) score += 6;
      if (p.premium) score += 4;

      return { p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}

/** Query suggestions surfaced under the AI search box. */
export const AI_SEARCH_EXAMPLES = [
  "3 BHK in Whitefield under 1.5 Cr with gym and pool",
  "Fully furnished 2 BHK for rent in Powai below 80k",
  "Ready to move RERA approved villa in Gurugram",
  "Office space in Noida Sector 62 above 2000 sqft",
  "Owner listed flats in Baner between 70 lakh and 1.2 cr",
];
