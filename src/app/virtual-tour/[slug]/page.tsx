import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPropertyBySlugAny } from "@/lib/data/properties-source";
import { buildMetadata } from "@/lib/seo";
import { VirtualTour } from "@/components/property/virtual-tour";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlugAny(slug);
  if (!property)
    return buildMetadata({ title: "Tour not found", description: "", noIndex: true });

  return buildMetadata({
    title: `Virtual tour — ${property.title}`,
    description: `Walk through ${property.title} in ${property.locality}, ${property.city} photo by photo.`,
    path: `/virtual-tour/${property.slug}`,
    image: property.images[0],
    noIndex: true,
  });
}

export default async function VirtualTourPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlugAny(slug);
  if (!property) notFound();

  return <VirtualTour property={property} />;
}
