import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { formatArea, formatPrice } from "@/lib/format";
import type { Agent, BlogPost, Project, Property } from "@/lib/types";

interface MetaInput {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  keywords?: string[];
  noIndex?: boolean;
}

export function buildMetadata({
  title,
  description,
  path = "/",
  image,
  type = "website",
  keywords,
  noIndex,
}: MetaInput): Metadata {
  const url = `${SITE.url}${path}`;
  const ogImage = image ?? `${SITE.url}/opengraph-image`;

  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url,
      siteName: SITE.name,
      type,
      locale: "en_IN",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

/* ---------------------------- JSON-LD builders --------------------------- */

export function organisationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: SITE.name,
    url: SITE.url,
    email: SITE.email,
    telephone: SITE.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address,
      addressCountry: "IN",
    },
    sameAs: Object.values(SITE.social),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE.url}/buy?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function propertySchema(p: Property) {
  return {
    "@context": "https://schema.org",
    "@type": p.intent === "rent" ? "RentAction" : "Residence",
    name: p.title,
    description: p.description.slice(0, 300),
    url: `${SITE.url}/property/${p.slug}`,
    image: p.images,
    address: {
      "@type": "PostalAddress",
      streetAddress: p.address,
      addressLocality: p.locality,
      addressRegion: p.city,
      postalCode: p.pincode,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: p.geo.lat,
      longitude: p.geo.lng,
    },
    numberOfRooms: p.bedrooms || undefined,
    floorSize: {
      "@type": "QuantitativeValue",
      value: p.areaSqft,
      unitCode: "FTK",
    },
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
    },
  };
}

export function projectSchema(p: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "ApartmentComplex",
    name: p.name,
    description: p.description,
    url: `${SITE.url}/projects/${p.slug}`,
    image: p.gallery,
    numberOfAccommodationUnits: p.totalUnits,
    address: {
      "@type": "PostalAddress",
      addressLocality: p.locality,
      addressRegion: p.city,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: p.geo.lat,
      longitude: p.geo.lng,
    },
  };
}

export function agentSchema(a: Agent) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: a.name,
    image: a.avatar,
    url: `${SITE.url}/agents/${a.slug}`,
    telephone: a.phone,
    email: a.email,
    areaServed: a.localities,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: a.rating,
      reviewCount: a.reviewCount,
    },
  };
}

export function articleSchema(post: BlogPost) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.cover,
    datePublished: post.publishedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: SITE.name },
    mainEntityOfPage: `${SITE.url}/blog/${post.slug}`,
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE.url}${item.url}`,
    })),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** Human-readable summary reused for meta descriptions on listing pages. */
export function propertyMetaDescription(p: Property): string {
  const parts = [
    p.title,
    `${formatArea(p.areaSqft)}`,
    formatPrice(p.price) + (p.intent === "rent" ? "/month" : ""),
    p.reraApproved ? "RERA approved" : null,
    `in ${p.locality}, ${p.city}`,
  ].filter(Boolean);
  return `${parts.join(" · ")}. View photos, floor plans, EMI and nearby amenities on ${SITE.name}.`;
}
