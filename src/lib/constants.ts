import type {
  Furnishing,
  PostedBy,
  PossessionStatus,
  PropertyType,
  SortKey,
} from "@/lib/types";

export const SITE = {
  name: "Pink Property",
  shortName: "Pink",
  tagline: "Find the address you deserve",
  description:
    "Pink Property is a premium real estate marketplace to buy, rent and invest in verified homes, commercial spaces and new projects across India.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://cloudaiseproperty.com",
  email: "hello@cloudaiseproperty.com",
  phone: "+91 98100 00000",
  whatsapp: "919810000000",
  address: "Cloudaise Tower, Sector 62, Noida, Uttar Pradesh 201309",
  social: {
    instagram: "https://instagram.com/cloudaiseproperty",
    linkedin: "https://linkedin.com/company/cloudaiseproperty",
    x: "https://x.com/cloudaiseprop",
    youtube: "https://youtube.com/@cloudaiseproperty",
  },
} as const;

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  apartment: "Apartment",
  villa: "Villa",
  "independent-house": "Independent House",
  plot: "Plot / Land",
  "builder-floor": "Builder Floor",
  penthouse: "Penthouse",
  studio: "Studio",
  office: "Office Space",
  shop: "Retail Shop",
  showroom: "Showroom",
  warehouse: "Warehouse",
  "co-working": "Co-working",
};

export const RESIDENTIAL_TYPES: PropertyType[] = [
  "apartment",
  "villa",
  "independent-house",
  "builder-floor",
  "penthouse",
  "studio",
  "plot",
];

export const COMMERCIAL_TYPES: PropertyType[] = [
  "office",
  "shop",
  "showroom",
  "warehouse",
  "co-working",
];

export const FURNISHING_LABELS: Record<Furnishing, string> = {
  unfurnished: "Unfurnished",
  "semi-furnished": "Semi Furnished",
  "fully-furnished": "Fully Furnished",
};

export const POSSESSION_LABELS: Record<PossessionStatus, string> = {
  "ready-to-move": "Ready to Move",
  "under-construction": "Under Construction",
  "new-launch": "New Launch",
};

export const POSTED_BY_LABELS: Record<PostedBy, string> = {
  owner: "Owner",
  agent: "Agent",
  builder: "Builder",
};

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "area-desc", label: "Area: largest first" },
  { value: "popular", label: "Most viewed" },
];

export const AMENITIES = [
  "Swimming Pool",
  "Gymnasium",
  "Clubhouse",
  "24x7 Security",
  "Power Backup",
  "Covered Parking",
  "Lift",
  "Kids Play Area",
  "Landscaped Garden",
  "Jogging Track",
  "Indoor Games",
  "Rain Water Harvesting",
  "Intercom",
  "Gated Community",
  "CCTV Surveillance",
  "Visitor Parking",
  "Community Hall",
  "Yoga Deck",
  "Pet Friendly",
  "EV Charging",
  "Sewage Treatment",
  "Fire Safety",
] as const;

/** Budget presets in rupees, used by the smart search bar. */
export const BUY_BUDGETS = [
  { label: "Under ₹50 L", min: 0, max: 5_000_000 },
  { label: "₹50 L – ₹1 Cr", min: 5_000_000, max: 10_000_000 },
  { label: "₹1 Cr – ₹2 Cr", min: 10_000_000, max: 20_000_000 },
  { label: "₹2 Cr – ₹5 Cr", min: 20_000_000, max: 50_000_000 },
  { label: "Above ₹5 Cr", min: 50_000_000, max: 500_000_000 },
];

export const RENT_BUDGETS = [
  { label: "Under ₹20 K", min: 0, max: 20_000 },
  { label: "₹20 K – ₹40 K", min: 20_000, max: 40_000 },
  { label: "₹40 K – ₹75 K", min: 40_000, max: 75_000 },
  { label: "₹75 K – ₹1.5 L", min: 75_000, max: 150_000 },
  { label: "Above ₹1.5 L", min: 150_000, max: 2_000_000 },
];

export const BEDROOM_OPTIONS = [1, 2, 3, 4, 5];

export const PRICE_BOUNDS = {
  buy: { min: 0, max: 150_000_000, step: 500_000 },
  rent: { min: 0, max: 500_000, step: 2_500 },
  commercial: { min: 0, max: 300_000_000, step: 1_000_000 },
  project: { min: 0, max: 200_000_000, step: 1_000_000 },
} as const;

export const NAV_LINKS = [
  { href: "/buy", label: "Buy" },
  { href: "/rent", label: "Rent" },
  { href: "/commercial", label: "Commercial" },
  { href: "/projects", label: "New Projects" },
  { href: "/agents", label: "Agents" },
  { href: "/builders", label: "Builders" },
  { href: "/blog", label: "Blog" },
];

/** Free-tier owners can post this many listings per calendar month before a paid plan is required. */
export const FREE_LISTING_LIMIT = 5;

export const MEMBERSHIP_PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: 0,
    period: "forever",
    listings: FREE_LISTING_LIMIT,
    features: [
      `${FREE_LISTING_LIMIT} free listings every month`,
      "Quota resets automatically on the 1st",
      "Basic listing visibility",
      "Email lead alerts",
      "Standard support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: 2999,
    period: "per month",
    listings: 25,
    highlight: true,
    features: [
      "25 listings every month",
      "5 featured listing slots",
      "Verified badge on profile",
      "Lead manager + WhatsApp alerts",
      "Performance analytics",
      "Priority support",
    ],
  },
  {
    id: "elite",
    name: "Elite",
    price: 8999,
    period: "per month",
    listings: 200,
    features: [
      "200 listings every month",
      "Unlimited featured slots",
      "Homepage premium placement",
      "Dedicated relationship manager",
      "Branded microsite",
      "API access for bulk upload",
    ],
  },
];
