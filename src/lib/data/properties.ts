import type {
  Facing,
  Furnishing,
  PostedBy,
  PossessionStatus,
  Property,
  PropertyType,
} from "@/lib/types";
import { AMENITIES, COMMERCIAL_TYPES, PROPERTY_TYPE_LABELS } from "@/lib/constants";
import { CITIES } from "@/lib/data/cities";
import { AGENTS } from "@/lib/data/agents";
import { BUILDERS } from "@/lib/data/builders";
import {
  COMMERCIAL_IMAGES,
  FLOOR_PLAN_IMAGES,
  INTERIOR_IMAGES,
  RESIDENTIAL_IMAGES,
  pick,
} from "@/lib/data/images";
import { slugify } from "@/lib/format";

/* ------------------------------------------------------------------ *
 * Deterministic PRNG. The catalogue is generated once at module load;
 * a fixed seed keeps ids, prices and slugs stable between renders and
 * between builds, which matters for SSR hydration and for sitemaps.
 * ------------------------------------------------------------------ */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FACINGS: Facing[] = [
  "North",
  "South",
  "East",
  "West",
  "North-East",
  "North-West",
  "South-East",
  "South-West",
];

const FURNISHINGS: Furnishing[] = [
  "unfurnished",
  "semi-furnished",
  "fully-furnished",
];

const POSSESSIONS: PossessionStatus[] = [
  "ready-to-move",
  "under-construction",
  "new-launch",
];

const RESI_TYPES: PropertyType[] = [
  "apartment",
  "apartment",
  "apartment",
  "villa",
  "independent-house",
  "builder-floor",
  "penthouse",
  "studio",
  "plot",
];

const SOCIETY_NAMES = [
  "Sunveil Residences",
  "Emerald Crest",
  "Aurora Heights",
  "Palm Meridian",
  "Ivory Court",
  "Sapphire Enclave",
  "Willow Grove",
  "Marina Bloom",
  "Solstice Towers",
  "Verdant Vista",
  "Amber Woods",
  "Celeste Park",
  "Northwind Manor",
  "Lakeview Terraces",
  "Casa Serene",
  "Regalia One",
  "Orchid Bay",
  "Skyline Quarters",
  "Copperleaf Homes",
  "Azure Nest",
];

const COMMERCIAL_NAMES = [
  "Axis Corporate Park",
  "Trident Business Bay",
  "Nexus Tech Hub",
  "Crown Retail Square",
  "Ironwood Logistics Park",
  "Prime Trade Centre",
  "Beacon Office Suites",
  "Highstreet Galleria",
];

const SCHOOL_NAMES = [
  "Delhi Public School",
  "Ryan International",
  "Podar International",
  "Vibgyor High",
  "Greenwood Academy",
  "The Heritage School",
  "Amity International",
];

const HOSPITAL_NAMES = [
  "Fortis Hospital",
  "Apollo Clinic",
  "Manipal Hospital",
  "Max Healthcare",
  "Columbia Asia",
  "Cloudnine Care",
  "Sterling Multispeciality",
];

const METRO_NAMES = [
  "Metro Station",
  "Interchange Metro",
  "Central Metro",
  "Business District Metro",
];

const OWNER_NAMES = [
  "Ankit Verma",
  "Priya Deshmukh",
  "Rahul Menon",
  "Nisha Agarwal",
  "Suresh Pillai",
  "Tanvi Joshi",
  "Imran Sheikh",
  "Aditi Rao",
];

const CITY_GEO: Record<string, { lat: number; lng: number }> = {
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Delhi: { lat: 28.6139, lng: 77.209 },
  Bangalore: { lat: 12.9716, lng: 77.5946 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Gurugram: { lat: 28.4595, lng: 77.0266 },
  Noida: { lat: 28.5355, lng: 77.391 },
};

function buildDescription(p: {
  bhk: string;
  type: string;
  society: string;
  locality: string;
  city: string;
  area: number;
  furnishing: Furnishing;
  possession: PossessionStatus;
  amenities: string[];
}): string {
  const furnish = p.furnishing.replace("-", " ");
  return [
    `${p.bhk} ${p.type.toLowerCase()} of ${p.area} sq.ft in ${p.society}, ${p.locality}, ${p.city}.`,
    `The home comes ${furnish} and is ${p.possession.replace(/-/g, " ")}.`,
    `Layout is efficient with cross ventilation in the living area and a utility balcony off the kitchen.`,
    `The society offers ${p.amenities.slice(0, 4).join(", ").toLowerCase()} among other facilities, with round-the-clock security at both gates.`,
    `Schools, daily-needs retail and the nearest metro line are all within a short drive, and the arterial road connects to the main business district without entering inner-lane traffic.`,
  ].join(" ");
}

function generate(): Property[] {
  const rand = mulberry32(20260731);
  const out: Property[] = [];
  const usedSlugs = new Set<string>();

  const TOTAL = 96;

  for (let i = 0; i < TOTAL; i++) {
    const city = CITIES[i % CITIES.length];
    const locality =
      city.popularLocalities[
        Math.floor(rand() * city.popularLocalities.length)
      ];

    // Intent mix: ~40% buy, ~30% rent, ~30% commercial
    const roll = rand();
    const intent = roll < 0.4 ? "buy" : roll < 0.7 ? "rent" : "commercial";

    const isCommercial = intent === "commercial";
    const propertyType = isCommercial
      ? COMMERCIAL_TYPES[Math.floor(rand() * COMMERCIAL_TYPES.length)]
      : RESI_TYPES[Math.floor(rand() * RESI_TYPES.length)];

    const isPlot = propertyType === "plot";
    const bedrooms = isCommercial || isPlot
      ? 0
      : propertyType === "studio"
        ? 1
        : 1 + Math.floor(rand() * 4);
    const bathrooms = isCommercial || isPlot ? 1 + Math.floor(rand() * 3) : Math.max(1, bedrooms - (rand() > 0.6 ? 1 : 0));

    const baseArea = isCommercial
      ? 600 + Math.floor(rand() * 9400)
      : isPlot
        ? 900 + Math.floor(rand() * 3600)
        : 380 + bedrooms * (420 + Math.floor(rand() * 260));
    const areaSqft = Math.round(baseArea / 5) * 5;

    // Price derived from city rate so the numbers stay believable.
    const rateJitter = 0.72 + rand() * 0.66;
    const rate = Math.round(city.avgPricePerSqft * rateJitter);

    let price: number;
    if (intent === "rent") {
      // ~0.28% of capital value per month, a realistic Indian gross yield
      price = Math.round((areaSqft * rate * 0.0028) / 500) * 500;
      price = Math.max(7_000, price);
    } else {
      price = Math.round((areaSqft * rate) / 50_000) * 50_000;
      price = Math.max(1_500_000, price);
    }

    const society = isCommercial
      ? COMMERCIAL_NAMES[Math.floor(rand() * COMMERCIAL_NAMES.length)]
      : SOCIETY_NAMES[Math.floor(rand() * SOCIETY_NAMES.length)];

    const furnishing = FURNISHINGS[Math.floor(rand() * FURNISHINGS.length)];
    const possession =
      intent === "rent"
        ? "ready-to-move"
        : POSSESSIONS[Math.floor(rand() * POSSESSIONS.length)];

    const amenityCount = 6 + Math.floor(rand() * 8);
    const amenityStart = Math.floor(rand() * AMENITIES.length);
    const amenities = Array.from(
      { length: amenityCount },
      (_, k) => AMENITIES[(amenityStart + k * 3) % AMENITIES.length],
    ).filter((v, idx, arr) => arr.indexOf(v) === idx);

    const postedByRoll = rand();
    const postedBy: PostedBy =
      postedByRoll < 0.42 ? "agent" : postedByRoll < 0.8 ? "owner" : "builder";

    const agent =
      postedBy === "agent"
        ? (AGENTS.find((a) => a.city === city.name) ??
          AGENTS[i % AGENTS.length])
        : undefined;
    const builder =
      postedBy === "builder" ? BUILDERS[i % BUILDERS.length] : undefined;

    const typeLabel = PROPERTY_TYPE_LABELS[propertyType];
    const bhk = isCommercial || isPlot ? typeLabel : `${bedrooms} BHK`;

    const titleCore = isCommercial
      ? `${typeLabel} in ${society}`
      : `${bhk} ${typeLabel} in ${society}`;
    const title = `${titleCore}, ${locality}`;

    let slug = slugify(`${titleCore}-${locality}-${city.name}`);
    let n = 2;
    while (usedSlugs.has(slug)) slug = `${slugify(titleCore)}-${slugify(locality)}-${city.slug}-${n++}`;
    usedSlugs.add(slug);

    const imagePool = isCommercial ? COMMERCIAL_IMAGES : RESIDENTIAL_IMAGES;
    const images = [
      pick(imagePool, i * 3),
      pick(INTERIOR_IMAGES, i * 5 + 1),
      pick(INTERIOR_IMAGES, i * 5 + 4),
      pick(imagePool, i * 3 + 2),
      pick(INTERIOR_IMAGES, i * 5 + 8),
      pick(imagePool, i * 3 + 5),
    ];

    const geoBase = CITY_GEO[city.name];
    const geo = {
      lat: +(geoBase.lat + (rand() - 0.5) * 0.16).toFixed(5),
      lng: +(geoBase.lng + (rand() - 0.5) * 0.16).toFixed(5),
    };

    const totalFloors = isPlot ? 0 : 3 + Math.floor(rand() * 28);
    const floor = isPlot ? 0 : Math.floor(rand() * (totalFloors + 1));

    const createdAt = new Date(
      Date.UTC(2026, 6, 31) - Math.floor(rand() * 150) * 86_400_000,
    ).toISOString();

    const floorPlans = isPlot
      ? []
      : Array.from({ length: isCommercial ? 2 : 3 }, (_, k) => {
          const beds = isCommercial ? 0 : Math.max(1, bedrooms - 1 + k);
          const planArea = Math.round((areaSqft * (0.82 + k * 0.18)) / 5) * 5;
          return {
            label: isCommercial
              ? `${["Bare shell", "Warm shell", "Fully fitted"][k]} floor plate`
              : `${beds} BHK`,
            areaSqft: planArea,
            bedrooms: beds,
            bathrooms: Math.max(1, beds - (k === 0 ? 1 : 0)),
            price:
              intent === "rent"
                ? Math.round((price * (0.82 + k * 0.18)) / 500) * 500
                : Math.round((price * (0.82 + k * 0.18)) / 50_000) * 50_000,
            image: FLOOR_PLAN_IMAGES[k % FLOOR_PLAN_IMAGES.length],
          };
        });

    out.push({
      id: `cp-${String(i + 1).padStart(4, "0")}`,
      slug,
      title,
      description: buildDescription({
        bhk,
        type: typeLabel,
        society,
        locality,
        city: city.name,
        area: areaSqft,
        furnishing,
        possession,
        amenities,
      }),
      intent,
      propertyType,
      status: "approved",
      price,
      pricePerSqft: intent === "rent" ? undefined : Math.round(price / areaSqft),
      maintenanceMonthly:
        isPlot ? undefined : Math.round((areaSqft * (1.5 + rand() * 3)) / 50) * 50,
      securityDeposit:
        intent === "rent" ? price * (2 + Math.floor(rand() * 3)) : undefined,
      negotiable: rand() > 0.45,
      areaSqft,
      carpetAreaSqft: Math.round((areaSqft * (0.68 + rand() * 0.12)) / 5) * 5,
      bedrooms,
      bathrooms,
      balconies: isCommercial || isPlot ? 0 : Math.floor(rand() * 3),
      floor,
      totalFloors,
      facing: FACINGS[Math.floor(rand() * FACINGS.length)],
      ageYears: possession === "ready-to-move" ? Math.floor(rand() * 12) : 0,
      furnishing,
      possession,
      possessionDate:
        possession === "ready-to-move"
          ? undefined
          : new Date(
              Date.UTC(2026, 6, 31) +
                (180 + Math.floor(rand() * 900)) * 86_400_000,
            ).toISOString(),
      reraApproved: rand() > 0.28,
      reraId:
        rand() > 0.28
          ? `RERA/${city.slug.slice(0, 3).toUpperCase()}/2026/${1000 + i}`
          : undefined,
      city: city.name,
      locality,
      address: `${society}, ${locality}, ${city.name}, ${city.state}`,
      pincode: String(110_000 + Math.floor(rand() * 600_000)).slice(0, 6),
      geo,
      amenities,
      images,
      virtualTourUrl: rand() > 0.55 ? `/virtual-tour/${slug}` : undefined,
      floorPlans,
      postedBy,
      agentId: agent?.id,
      builderId: builder?.id,
      ownerName:
        agent?.name ??
        builder?.name ??
        OWNER_NAMES[Math.floor(rand() * OWNER_NAMES.length)],
      ownerPhone: agent?.phone ?? "+91 98 100 " + (10000 + Math.floor(rand() * 89999)),
      featured: rand() > 0.78,
      premium: rand() > 0.72,
      verified: rand() > 0.24,
      views: 120 + Math.floor(rand() * 9800),
      createdAt,
      nearby: {
        schools: Array.from({ length: 3 }, (_, k) => ({
          name: `${SCHOOL_NAMES[(i + k) % SCHOOL_NAMES.length]}, ${locality}`,
          distanceKm: +(0.4 + rand() * 3.2).toFixed(1),
          rating: +(3.8 + rand() * 1.1).toFixed(1),
        })),
        hospitals: Array.from({ length: 3 }, (_, k) => ({
          name: `${HOSPITAL_NAMES[(i + k) % HOSPITAL_NAMES.length]}, ${locality}`,
          distanceKm: +(0.6 + rand() * 4).toFixed(1),
          rating: +(3.9 + rand() * 1).toFixed(1),
        })),
        metro: Array.from({ length: 2 }, (_, k) => ({
          name: `${locality} ${METRO_NAMES[(i + k) % METRO_NAMES.length]}`,
          distanceKm: +(0.3 + rand() * 2.6).toFixed(1),
        })),
      },
    });
  }

  return out;
}

export const PROPERTIES: Property[] = generate();

export function getPropertyBySlug(slug: string): Property | undefined {
  return PROPERTIES.find((p) => p.slug === slug);
}

export function getPropertyById(id: string): Property | undefined {
  return PROPERTIES.find((p) => p.id === id);
}

export function getPropertiesByIds(ids: string[]): Property[] {
  return ids
    .map((id) => PROPERTIES.find((p) => p.id === id))
    .filter((p): p is Property => Boolean(p));
}

export function similarProperties(
  property: Property,
  limit = 4,
  source: Property[] = PROPERTIES,
): Property[] {
  return source.filter(
    (p) =>
      p.id !== property.id &&
      p.intent === property.intent &&
      p.city === property.city,
  )
    .sort(
      (a, b) =>
        Math.abs(a.price - property.price) - Math.abs(b.price - property.price),
    )
    .slice(0, limit);
}

export function propertiesByAgent(agentId: string): Property[] {
  return PROPERTIES.filter((p) => p.agentId === agentId);
}

export function propertiesByBuilder(builderId: string): Property[] {
  return PROPERTIES.filter((p) => p.builderId === builderId);
}
