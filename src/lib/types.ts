/**
 * Domain model for Cloudaise Property.
 * These types mirror the Postgres schema in `supabase/schema.sql`, so the same
 * shapes flow from the database through the server components to the UI.
 */

export type ListingIntent = "buy" | "rent" | "commercial" | "project";

export type PropertyType =
  | "apartment"
  | "villa"
  | "independent-house"
  | "plot"
  | "builder-floor"
  | "penthouse"
  | "studio"
  | "office"
  | "shop"
  | "showroom"
  | "warehouse"
  | "co-working";

export type Furnishing = "unfurnished" | "semi-furnished" | "fully-furnished";

export type PossessionStatus =
  | "ready-to-move"
  | "under-construction"
  | "new-launch";

export type PostedBy = "owner" | "agent" | "builder";

export type ListingStatus = "pending" | "approved" | "rejected" | "sold";

export type Facing =
  | "North"
  | "South"
  | "East"
  | "West"
  | "North-East"
  | "North-West"
  | "South-East"
  | "South-West";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface NearbyPlace {
  name: string;
  distanceKm: number;
  rating?: number;
}

export interface FloorPlan {
  label: string;
  areaSqft: number;
  bedrooms: number;
  bathrooms: number;
  price: number;
  image: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  description: string;
  intent: ListingIntent;
  propertyType: PropertyType;
  status: ListingStatus;

  price: number; // total price for buy/commercial-sale, monthly rent for rent
  pricePerSqft?: number;
  maintenanceMonthly?: number;
  securityDeposit?: number;
  negotiable: boolean;

  areaSqft: number;
  carpetAreaSqft?: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  floor: number;
  totalFloors: number;
  facing: Facing;
  ageYears: number;

  furnishing: Furnishing;
  possession: PossessionStatus;
  possessionDate?: string;
  reraApproved: boolean;
  reraId?: string;

  city: string;
  locality: string;
  address: string;
  pincode: string;
  geo: GeoPoint;

  amenities: string[];
  images: string[];
  virtualTourUrl?: string;
  floorPlans: FloorPlan[];

  postedBy: PostedBy;
  agentId?: string;
  builderId?: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;

  featured: boolean;
  premium: boolean;
  verified: boolean;
  views: number;
  createdAt: string;

  nearby: {
    schools: NearbyPlace[];
    hospitals: NearbyPlace[];
    metro: NearbyPlace[];
  };
}

export interface Agent {
  id: string;
  slug: string;
  name: string;
  agency: string;
  avatar: string;
  city: string;
  localities: string[];
  experienceYears: number;
  rating: number;
  reviewCount: number;
  activeListings: number;
  dealsClosed: number;
  specialisation: string[];
  verified: boolean;
  phone: string;
  email: string;
  about: string;
  languages: string[];
}

export interface Builder {
  id: string;
  slug: string;
  name: string;
  logo: string;
  cover: string;
  headquarters: string;
  establishedYear: number;
  projectsCompleted: number;
  projectsOngoing: number;
  citiesPresent: string[];
  rating: number;
  reraRegistered: boolean;
  about: string;
}

export interface ProjectUnit {
  config: string;
  areaSqft: number;
  priceFrom: number;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  builderId: string;
  city: string;
  locality: string;
  cover: string;
  gallery: string[];
  priceFrom: number;
  priceTo: number;
  possession: PossessionStatus;
  possessionDate: string;
  reraApproved: boolean;
  reraId: string;
  totalUnits: number;
  towers: number;
  acres: number;
  units: ProjectUnit[];
  amenities: string[];
  highlights: string[];
  geo: GeoPoint;
  description: string;
}

export interface City {
  slug: string;
  name: string;
  state: string;
  image: string;
  propertyCount: number;
  avgPricePerSqft: number;
  popularLocalities: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  category: string;
  author: string;
  authorAvatar: string;
  publishedAt: string;
  readMinutes: number;
  tags: string[];
  content: string;
}

export interface Review {
  id: string;
  name: string;
  avatar: string;
  city: string;
  role: string;
  rating: number;
  text: string;
}

export interface Lead {
  id: string;
  propertyId: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  createdAt: string;
  status: "new" | "contacted" | "visit-scheduled" | "closed";
}

export interface MembershipPlan {
  id: string;
  name: string;
  price: number;
  period: string;
  listings: number;
  highlight?: boolean;
  features: string[];
}

/** Everything the search/filter engine understands. */
export interface PropertyFilters {
  intent?: ListingIntent;
  q?: string;
  city?: string;
  localities?: string[];
  propertyTypes?: PropertyType[];
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number[];
  bathrooms?: number;
  minArea?: number;
  maxArea?: number;
  furnishing?: Furnishing[];
  possession?: PossessionStatus[];
  reraApproved?: boolean;
  amenities?: string[];
  builderId?: string;
  postedBy?: PostedBy[];
  verifiedOnly?: boolean;
  sort?: SortKey;
  page?: number;
  perPage?: number;
}

export type SortKey =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "area-desc"
  | "popular";
