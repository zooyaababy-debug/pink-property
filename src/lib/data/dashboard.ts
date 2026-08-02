import type { Lead } from "@/lib/types";
import { AVATARS } from "@/lib/data/images";
import { PROPERTIES } from "@/lib/data/properties";

/**
 * Sample activity for the dashboard and admin panel. Replace these getters
 * with Supabase queries scoped to the signed-in user — every consumer reads
 * through the functions below rather than the arrays.
 */

const listingIds = PROPERTIES.slice(0, 5).map((p) => p.id);

export const MY_LISTING_IDS = listingIds;

export const LEADS: Lead[] = [
  {
    id: "ld-01",
    propertyId: listingIds[0],
    name: "Rohan Deshpande",
    phone: "+91 98220 41155",
    email: "rohan.d@example.com",
    message: "Is the parking covered? Also can we visit this Saturday morning?",
    createdAt: "2026-07-29T09:20:00.000Z",
    status: "new",
  },
  {
    id: "ld-02",
    propertyId: listingIds[1],
    name: "Fatima Ansari",
    phone: "+91 99300 22881",
    email: "fatima.ansari@example.com",
    message: "Looking for a 3 BHK in the same society. Any other units available?",
    createdAt: "2026-07-28T14:05:00.000Z",
    status: "contacted",
  },
  {
    id: "ld-03",
    propertyId: listingIds[0],
    name: "Sandeep Yadav",
    phone: "+91 98110 66234",
    email: "sandeep.y@example.com",
    message: "Can you share the floor plan and the society maintenance figure?",
    createdAt: "2026-07-27T18:40:00.000Z",
    status: "visit-scheduled",
  },
  {
    id: "ld-04",
    propertyId: listingIds[2],
    name: "Priyanka Bhatt",
    phone: "+91 90040 71190",
    email: "priyanka.bhatt@example.com",
    message: "Interested if the price is negotiable. My budget stops at 1.1 Cr.",
    createdAt: "2026-07-25T11:15:00.000Z",
    status: "new",
  },
  {
    id: "ld-05",
    propertyId: listingIds[3],
    name: "Gaurav Khanna",
    phone: "+91 98730 55408",
    email: "gaurav.k@example.com",
    message: "Deal closed, thanks for the quick paperwork.",
    createdAt: "2026-07-18T08:30:00.000Z",
    status: "closed",
  },
];

export interface Message {
  id: string;
  name: string;
  avatar: string;
  preview: string;
  at: string;
  unread: boolean;
  thread: { from: "them" | "me"; text: string; at: string }[];
}

export const MESSAGES: Message[] = [
  {
    id: "ms-01",
    name: "Ritika Malhotra",
    avatar: AVATARS[0],
    preview: "The owner can do a Saturday 11am visit. Shall I confirm?",
    at: "2026-07-30T10:12:00.000Z",
    unread: true,
    thread: [
      {
        from: "them",
        text: "Hi! I saw you shortlisted the Powai listing. Would you like to see it this weekend?",
        at: "2026-07-30T09:40:00.000Z",
      },
      {
        from: "me",
        text: "Yes, Saturday works better for me. Morning if possible.",
        at: "2026-07-30T10:02:00.000Z",
      },
      {
        from: "them",
        text: "The owner can do a Saturday 11am visit. Shall I confirm?",
        at: "2026-07-30T10:12:00.000Z",
      },
    ],
  },
  {
    id: "ms-02",
    name: "Arjun Nair",
    avatar: AVATARS[1],
    preview: "Sending three more options on Sarjapur Road that fit your budget.",
    at: "2026-07-29T16:48:00.000Z",
    unread: true,
    thread: [
      {
        from: "me",
        text: "The Whitefield one was a bit small. Anything around 1600 sq.ft?",
        at: "2026-07-29T15:20:00.000Z",
      },
      {
        from: "them",
        text: "Sending three more options on Sarjapur Road that fit your budget.",
        at: "2026-07-29T16:48:00.000Z",
      },
    ],
  },
  {
    id: "ms-03",
    name: "Cloudaise Support",
    avatar: AVATARS[10],
    preview: "Your listing documents have been verified. The green badge is live.",
    at: "2026-07-27T12:00:00.000Z",
    unread: false,
    thread: [
      {
        from: "them",
        text: "Your listing documents have been verified. The green badge is live.",
        at: "2026-07-27T12:00:00.000Z",
      },
    ],
  },
];

export interface Notification {
  id: string;
  kind: "lead" | "price" | "verification" | "system" | "match";
  title: string;
  body: string;
  at: string;
  read: boolean;
}

export const NOTIFICATIONS: Notification[] = [
  {
    id: "nt-01",
    kind: "lead",
    title: "New enquiry on your Koramangala listing",
    body: "Rohan Deshpande asked about parking and wants to visit on Saturday.",
    at: "2026-07-29T09:20:00.000Z",
    read: false,
  },
  {
    id: "nt-02",
    kind: "match",
    title: "3 new listings match your saved search",
    body: "2–3 BHK in Baner under ₹1.2 Cr, ready to move.",
    at: "2026-07-28T07:00:00.000Z",
    read: false,
  },
  {
    id: "nt-03",
    kind: "verification",
    title: "Listing verified",
    body: "Ownership documents checked. Your listing now carries the verified badge.",
    at: "2026-07-27T12:00:00.000Z",
    read: true,
  },
  {
    id: "nt-04",
    kind: "price",
    title: "Price drop on a saved property",
    body: "A property in your wishlist dropped by ₹6 lakh this week.",
    at: "2026-07-24T17:30:00.000Z",
    read: true,
  },
  {
    id: "nt-05",
    kind: "system",
    title: "Membership renews in 12 days",
    body: "Your Growth plan renews on 12 August 2026 at ₹2,999.",
    at: "2026-07-20T06:00:00.000Z",
    read: true,
  },
];

export interface Payment {
  id: string;
  invoice: string;
  description: string;
  amount: number;
  method: string;
  at: string;
  status: "paid" | "pending" | "refunded";
}

export const PAYMENTS: Payment[] = [
  {
    id: "py-01",
    invoice: "CLD-2026-0731",
    description: "Growth membership · July 2026",
    amount: 2999,
    method: "UPI · HDFC",
    at: "2026-07-12T05:30:00.000Z",
    status: "paid",
  },
  {
    id: "py-02",
    invoice: "CLD-2026-0688",
    description: "Featured listing boost · 2 slots",
    amount: 1498,
    method: "Card · •••• 4412",
    at: "2026-06-28T11:10:00.000Z",
    status: "paid",
  },
  {
    id: "py-03",
    invoice: "CLD-2026-0644",
    description: "Growth membership · June 2026",
    amount: 2999,
    method: "UPI · HDFC",
    at: "2026-06-12T05:30:00.000Z",
    status: "paid",
  },
  {
    id: "py-04",
    invoice: "CLD-2026-0601",
    description: "Homepage premium placement",
    amount: 4999,
    method: "Netbanking · ICICI",
    at: "2026-05-30T09:45:00.000Z",
    status: "refunded",
  },
];

/** 12 weeks of views/leads for the dashboard sparkline. */
export const VIEW_SERIES = [
  180, 212, 198, 264, 310, 288, 342, 396, 374, 428, 460, 512,
];
export const LEAD_SERIES = [4, 6, 5, 9, 11, 8, 12, 15, 13, 17, 19, 22];
