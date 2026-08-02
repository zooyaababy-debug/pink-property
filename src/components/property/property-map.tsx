"use client";

import { ExternalLink, MapPin, Navigation } from "lucide-react";
import type { GeoPoint } from "@/lib/types";
import { Button } from "@/components/ui/button";

/**
 * Google Maps embed when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is present.
 * Without a key it falls back to an OpenStreetMap frame, so the location is
 * always visible rather than showing a "for development only" watermark.
 */
export function PropertyMap({
  geo,
  address,
  title,
  height = 340,
}: {
  geo: GeoPoint;
  address: string;
  title: string;
  height?: number;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const src = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${geo.lat},${geo.lng}&zoom=15`
    : `https://www.openstreetmap.org/export/embed.html?bbox=${geo.lng - 0.012}%2C${
        geo.lat - 0.008
      }%2C${geo.lng + 0.012}%2C${geo.lat + 0.008}&layer=mapnik&marker=${geo.lat}%2C${geo.lng}`;

  const directions = `https://www.google.com/maps/dir/?api=1&destination=${geo.lat},${geo.lng}`;

  return (
    <div className="overflow-hidden rounded-2xl border">
      <iframe
        title={`Map showing ${title}`}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        style={{ height }}
        className="w-full border-0"
      />

      <div className="bg-card flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground flex items-start gap-2 text-sm">
          <MapPin className="text-brand mt-0.5 size-4 shrink-0" />
          {address}
        </p>
        <div className="flex shrink-0 gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={directions} target="_blank" rel="noreferrer noopener">
              <Navigation className="size-4" /> Directions
            </a>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${geo.lat},${geo.lng}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              <ExternalLink className="size-4" /> Open map
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
