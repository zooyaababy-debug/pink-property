import { AVATARS } from "@/lib/data/images";

/** Sample administration data. Swap for Supabase queries in production. */

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "user" | "agent" | "builder" | "admin";
  city: string;
  listings: number;
  joinedAt: string;
  status: "active" | "suspended" | "pending";
  verified: boolean;
}

export const ADMIN_USERS: AdminUser[] = [
  {
    id: "us-01",
    name: "Ankit Verma",
    email: "ankit.verma@example.com",
    avatar: AVATARS[0],
    role: "user",
    city: "Pune",
    listings: 1,
    joinedAt: "2026-07-22",
    status: "active",
    verified: true,
  },
  {
    id: "us-02",
    name: "Ritika Malhotra",
    email: "ritika@skylinerealty.in",
    avatar: AVATARS[1],
    role: "agent",
    city: "Mumbai",
    listings: 46,
    joinedAt: "2025-11-04",
    status: "active",
    verified: true,
  },
  {
    id: "us-03",
    name: "Verdant Group",
    email: "sales@verdantgroup.in",
    avatar: AVATARS[2],
    role: "builder",
    city: "Mumbai",
    listings: 12,
    joinedAt: "2025-08-19",
    status: "active",
    verified: true,
  },
  {
    id: "us-04",
    name: "Sandeep Yadav",
    email: "sandeep.y@example.com",
    avatar: AVATARS[3],
    role: "user",
    city: "Delhi",
    listings: 0,
    joinedAt: "2026-07-28",
    status: "pending",
    verified: false,
  },
  {
    id: "us-05",
    name: "Neha Kapoor",
    email: "neha.kapoor@quickhomes.in",
    avatar: AVATARS[4],
    role: "agent",
    city: "Gurugram",
    listings: 8,
    joinedAt: "2026-06-11",
    status: "suspended",
    verified: false,
  },
  {
    id: "us-06",
    name: "Meera Iyer",
    email: "meera@bluecrestrealty.in",
    avatar: AVATARS[5],
    role: "agent",
    city: "Chennai",
    listings: 33,
    joinedAt: "2026-01-30",
    status: "active",
    verified: true,
  },
  {
    id: "us-07",
    name: "Cloudaise Ops",
    email: "ops@cloudaiseproperty.com",
    avatar: AVATARS[6],
    role: "admin",
    city: "Noida",
    listings: 0,
    joinedAt: "2025-06-01",
    status: "active",
    verified: true,
  },
];

export interface AdCampaign {
  id: string;
  name: string;
  advertiser: string;
  placement: string;
  impressions: number;
  clicks: number;
  spend: number;
  status: "live" | "paused" | "ended";
  endsAt: string;
}

export const AD_CAMPAIGNS: AdCampaign[] = [
  {
    id: "ad-01",
    name: "Verdant One launch banner",
    advertiser: "Verdant Group",
    placement: "Home hero strip",
    impressions: 482_300,
    clicks: 9_412,
    spend: 240_000,
    status: "live",
    endsAt: "2026-09-30",
  },
  {
    id: "ad-02",
    name: "Aurelia Skypark sidebar",
    advertiser: "Aurelia Infra",
    placement: "Search sidebar",
    impressions: 310_880,
    clicks: 5_118,
    spend: 145_000,
    status: "live",
    endsAt: "2026-08-31",
  },
  {
    id: "ad-03",
    name: "Home loan partner tile",
    advertiser: "Meridian Finance",
    placement: "Property detail",
    impressions: 620_140,
    clicks: 14_226,
    spend: 380_000,
    status: "paused",
    endsAt: "2026-10-15",
  },
  {
    id: "ad-04",
    name: "Northcrest Boulevard takeover",
    advertiser: "Northcrest Developers",
    placement: "City landing",
    impressions: 198_450,
    clicks: 3_004,
    spend: 96_000,
    status: "ended",
    endsAt: "2026-06-30",
  },
];

export interface Coupon {
  code: string;
  description: string;
  discount: string;
  uses: number;
  maxUses: number;
  expiresAt: string;
  active: boolean;
}

export const COUPONS: Coupon[] = [
  {
    code: "CLOUD25",
    description: "25% off the first month of any paid plan",
    discount: "25%",
    uses: 412,
    maxUses: 1000,
    expiresAt: "2026-09-30",
    active: true,
  },
  {
    code: "AGENT500",
    description: "₹500 off Growth for verified agents",
    discount: "₹500",
    uses: 188,
    maxUses: 500,
    expiresAt: "2026-08-31",
    active: true,
  },
  {
    code: "FEATURE1",
    description: "One free featured slot for 14 days",
    discount: "1 slot",
    uses: 96,
    maxUses: 200,
    expiresAt: "2026-08-15",
    active: true,
  },
  {
    code: "LAUNCH50",
    description: "Launch offer — 50% off Elite",
    discount: "50%",
    uses: 500,
    maxUses: 500,
    expiresAt: "2026-03-31",
    active: false,
  },
];

export interface AdminPayment {
  id: string;
  user: string;
  plan: string;
  amount: number;
  method: string;
  at: string;
  status: "paid" | "pending" | "failed" | "refunded";
}

export const ADMIN_PAYMENTS: AdminPayment[] = [
  {
    id: "ap-01",
    user: "Ritika Malhotra",
    plan: "Elite · monthly",
    amount: 8999,
    method: "UPI",
    at: "2026-07-30",
    status: "paid",
  },
  {
    id: "ap-02",
    user: "Verdant Group",
    plan: "Elite · annual",
    amount: 89990,
    method: "Netbanking",
    at: "2026-07-29",
    status: "paid",
  },
  {
    id: "ap-03",
    user: "Neha Kapoor",
    plan: "Growth · monthly",
    amount: 2999,
    method: "Card",
    at: "2026-07-28",
    status: "failed",
  },
  {
    id: "ap-04",
    user: "Meera Iyer",
    plan: "Growth · monthly",
    amount: 2999,
    method: "UPI",
    at: "2026-07-27",
    status: "paid",
  },
  {
    id: "ap-05",
    user: "Ankit Verma",
    plan: "Featured boost",
    amount: 749,
    method: "UPI",
    at: "2026-07-26",
    status: "refunded",
  },
];

/** Weekly platform metrics for the analytics charts. */
export const TRAFFIC_SERIES = [
  18_400, 21_200, 19_800, 26_400, 31_000, 28_800, 34_200, 39_600, 37_400,
  42_800, 46_000, 51_200,
];
export const SIGNUP_SERIES = [
  240, 288, 262, 344, 402, 380, 448, 512, 486, 560, 604, 672,
];
export const REVENUE_SERIES = [
  380_000, 412_000, 396_000, 468_000, 522_000, 504_000, 588_000, 646_000,
  622_000, 704_000, 748_000, 812_000,
];

export const TOP_CITIES = [
  { city: "Bangalore", listings: 21_340, share: 21 },
  { city: "Mumbai", listings: 18_420, share: 18 },
  { city: "Gurugram", listings: 13_580, share: 13 },
  { city: "Delhi", listings: 14_260, share: 14 },
  { city: "Pune", listings: 12_980, share: 13 },
  { city: "Hyderabad", listings: 11_750, share: 11 },
];
