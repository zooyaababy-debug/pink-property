import type { City } from "@/lib/types";
import { CITY_IMAGES } from "@/lib/data/images";

export const CITIES: City[] = [
  {
    slug: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    image: CITY_IMAGES.mumbai,
    propertyCount: 18420,
    avgPricePerSqft: 28500,
    popularLocalities: [
      "Bandra West",
      "Andheri West",
      "Powai",
      "Lower Parel",
      "Chembur",
      "Goregaon East",
      "Malad West",
      "Thane West",
    ],
  },
  {
    slug: "delhi",
    name: "Delhi",
    state: "Delhi NCR",
    image: CITY_IMAGES.delhi,
    propertyCount: 14260,
    avgPricePerSqft: 19800,
    popularLocalities: [
      "Dwarka",
      "Saket",
      "Vasant Kunj",
      "Rohini",
      "Greater Kailash",
      "Janakpuri",
      "Punjabi Bagh",
      "Mayur Vihar",
    ],
  },
  {
    slug: "bangalore",
    name: "Bangalore",
    state: "Karnataka",
    image: CITY_IMAGES.bangalore,
    propertyCount: 21340,
    avgPricePerSqft: 9200,
    popularLocalities: [
      "Whitefield",
      "Koramangala",
      "Indiranagar",
      "HSR Layout",
      "Sarjapur Road",
      "Hebbal",
      "Electronic City",
      "Yelahanka",
    ],
  },
  {
    slug: "pune",
    name: "Pune",
    state: "Maharashtra",
    image: CITY_IMAGES.pune,
    propertyCount: 12980,
    avgPricePerSqft: 8600,
    popularLocalities: [
      "Baner",
      "Hinjewadi",
      "Kharadi",
      "Wakad",
      "Koregaon Park",
      "Viman Nagar",
      "Hadapsar",
      "Balewadi",
    ],
  },
  {
    slug: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    image: CITY_IMAGES.hyderabad,
    propertyCount: 11750,
    avgPricePerSqft: 7400,
    popularLocalities: [
      "Gachibowli",
      "Kondapur",
      "Madhapur",
      "Kokapet",
      "Banjara Hills",
      "Jubilee Hills",
      "Miyapur",
      "Narsingi",
    ],
  },
  {
    slug: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    image: CITY_IMAGES.chennai,
    propertyCount: 9310,
    avgPricePerSqft: 8100,
    popularLocalities: [
      "OMR",
      "Adyar",
      "Velachery",
      "Anna Nagar",
      "Porur",
      "T. Nagar",
      "Perungudi",
      "Thoraipakkam",
    ],
  },
  {
    slug: "gurugram",
    name: "Gurugram",
    state: "Haryana",
    image: CITY_IMAGES.gurugram,
    propertyCount: 13580,
    avgPricePerSqft: 14200,
    popularLocalities: [
      "Golf Course Road",
      "Sohna Road",
      "Sector 65",
      "DLF Phase 5",
      "New Gurgaon",
      "MG Road",
      "Sector 79",
      "Dwarka Expressway",
    ],
  },
  {
    slug: "noida",
    name: "Noida",
    state: "Uttar Pradesh",
    image: CITY_IMAGES.noida,
    propertyCount: 10240,
    avgPricePerSqft: 9700,
    popularLocalities: [
      "Sector 150",
      "Sector 137",
      "Noida Extension",
      "Sector 128",
      "Sector 62",
      "Sector 78",
      "Greater Noida West",
      "Sector 100",
    ],
  },
];

export const CITY_NAMES = CITIES.map((c) => c.name);

export function getCity(slugOrName: string): City | undefined {
  const key = slugOrName.toLowerCase();
  return CITIES.find((c) => c.slug === key || c.name.toLowerCase() === key);
}

export function localitiesFor(cityName?: string): string[] {
  if (!cityName) return CITIES.flatMap((c) => c.popularLocalities);
  return getCity(cityName)?.popularLocalities ?? [];
}
