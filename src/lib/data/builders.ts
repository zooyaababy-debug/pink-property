import type { Builder } from "@/lib/types";
import { PROJECT_IMAGES } from "@/lib/data/images";

export const BUILDERS: Builder[] = [
  {
    id: "bl-01",
    slug: "verdant-group",
    name: "Verdant Group",
    logo: "VG",
    cover: PROJECT_IMAGES[0],
    headquarters: "Mumbai, Maharashtra",
    establishedYear: 1994,
    projectsCompleted: 78,
    projectsOngoing: 12,
    citiesPresent: ["Mumbai", "Pune", "Bangalore"],
    rating: 4.6,
    reraRegistered: true,
    about:
      "Three decades of large-format residential development on the west coast, known for handing over on schedule and for unusually generous open space in every masterplan.",
  },
  {
    id: "bl-02",
    slug: "aurelia-infra",
    name: "Aurelia Infra",
    logo: "AI",
    cover: PROJECT_IMAGES[1],
    headquarters: "Bangalore, Karnataka",
    establishedYear: 2003,
    projectsCompleted: 44,
    projectsOngoing: 9,
    citiesPresent: ["Bangalore", "Hyderabad", "Chennai"],
    rating: 4.5,
    reraRegistered: true,
    about:
      "South India specialist building IGBC-certified townships close to major tech corridors, with in-house facility management after handover.",
  },
  {
    id: "bl-03",
    slug: "northcrest-developers",
    name: "Northcrest Developers",
    logo: "NC",
    cover: PROJECT_IMAGES[2],
    headquarters: "Gurugram, Haryana",
    establishedYear: 1988,
    projectsCompleted: 96,
    projectsOngoing: 15,
    citiesPresent: ["Gurugram", "Delhi", "Noida"],
    rating: 4.4,
    reraRegistered: true,
    about:
      "The oldest name on our platform in the NCR belt, with a portfolio spanning luxury condominiums, plotted colonies and grade-A office parks.",
  },
  {
    id: "bl-04",
    slug: "solstice-realty",
    name: "Solstice Realty",
    logo: "SR",
    cover: PROJECT_IMAGES[3],
    headquarters: "Pune, Maharashtra",
    establishedYear: 2010,
    projectsCompleted: 26,
    projectsOngoing: 8,
    citiesPresent: ["Pune", "Nashik", "Mumbai"],
    rating: 4.7,
    reraRegistered: true,
    about:
      "A younger developer with a design-led approach — every project is done with an external architecture practice and delivers fully finished interiors.",
  },
  {
    id: "bl-05",
    slug: "meridian-habitat",
    name: "Meridian Habitat",
    logo: "MH",
    cover: PROJECT_IMAGES[4],
    headquarters: "Hyderabad, Telangana",
    establishedYear: 1999,
    projectsCompleted: 52,
    projectsOngoing: 11,
    citiesPresent: ["Hyderabad", "Bangalore", "Chennai"],
    rating: 4.5,
    reraRegistered: true,
    about:
      "Best known for high-rise towers in west Hyderabad with resort-scale clubhouses and consistently strong resale performance.",
  },
  {
    id: "bl-06",
    slug: "lumina-estates",
    name: "Lumina Estates",
    logo: "LE",
    cover: PROJECT_IMAGES[5],
    headquarters: "Noida, Uttar Pradesh",
    establishedYear: 2007,
    projectsCompleted: 31,
    projectsOngoing: 7,
    citiesPresent: ["Noida", "Greater Noida", "Ghaziabad"],
    rating: 4.3,
    reraRegistered: true,
    about:
      "Mid-premium apartments along the Noida Expressway, with a focus on efficient layouts and low maintenance costs for end users.",
  },
];

export function getBuilder(idOrSlug: string): Builder | undefined {
  return BUILDERS.find((b) => b.id === idOrSlug || b.slug === idOrSlug);
}
