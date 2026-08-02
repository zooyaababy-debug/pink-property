import type { Review } from "@/lib/types";
import { AVATARS } from "@/lib/data/images";

export const REVIEWS: Review[] = [
  {
    id: "rv-01",
    name: "Aditya Krishnan",
    avatar: AVATARS[8],
    city: "Bangalore",
    role: "Bought a 3 BHK in Whitefield",
    rating: 5,
    text: "I shortlisted eleven homes on Cloudaise over a weekend and saw four of them the next week. What actually helped was the verified tag — every one of those four existed exactly as listed, which had not been my experience elsewhere.",
  },
  {
    id: "rv-02",
    name: "Nandita Sen",
    avatar: AVATARS[9],
    city: "Mumbai",
    role: "Rented in Powai",
    rating: 5,
    text: "Moving from Kolkata with two weeks' notice. The owner-only filter and the WhatsApp button meant I could talk to actual landlords instead of getting routed through six brokers. Signed the agreement before I landed.",
  },
  {
    id: "rv-03",
    name: "Vikram Chowdhury",
    avatar: AVATARS[10],
    city: "Gurugram",
    role: "Invested in a new project",
    rating: 4,
    text: "The RERA details and the quarterly progress links saved me a lot of digging. I would like more historical price data on the locality pages, but for shortlisting it is the cleanest platform I have used.",
  },
  {
    id: "rv-04",
    name: "Sarita Menon",
    avatar: AVATARS[11],
    city: "Pune",
    role: "Sold a 2 BHK in Baner",
    rating: 5,
    text: "Listed on a Tuesday, eleven genuine enquiries by Friday, closed in five weeks at my asking price. The lead dashboard telling me who had actually viewed the listing was the part I used most.",
  },
  {
    id: "rv-05",
    name: "Harpreet Gill",
    avatar: AVATARS[3],
    city: "Delhi",
    role: "Bought a builder floor",
    rating: 5,
    text: "The EMI and eligibility calculators are on the property page itself, so I knew what I could afford before I called anyone. Small thing, but it changed how I searched.",
  },
  {
    id: "rv-06",
    name: "Zoya Rahman",
    avatar: AVATARS[7],
    city: "Hyderabad",
    role: "Leased office space",
    rating: 4,
    text: "Commercial listings on most portals are thin. Here I got floor plates, fit-out status and CAM figures upfront, which meant far fewer wasted site visits.",
  },
];
