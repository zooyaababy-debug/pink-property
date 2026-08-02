import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";
import { CITIES } from "@/lib/data/cities";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mesh-hero flex min-h-[70vh] items-center">
      <div className="container-page py-16 text-center">
        <span className="glass shadow-soft text-brand mx-auto mb-6 flex size-20 items-center justify-center rounded-3xl">
          <Compass className="size-9" />
        </span>

        <p className="font-heading text-brand text-6xl font-extrabold sm:text-7xl">
          404
        </p>
        <h1 className="font-heading mt-3 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
          This address does not exist
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-md text-sm leading-relaxed sm:text-base">
          The listing may have been sold, rented out or taken down. Try a
          search instead — there are plenty of verified homes still available.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-brand-gradient font-semibold text-white">
            <Link href="/">
              <Home className="size-4" /> Back to home
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/buy">
              <Search className="size-4" /> Search properties
            </Link>
          </Button>
        </div>

        <div className="mt-12">
          <p className="text-muted-foreground mb-3 text-xs font-semibold tracking-wide uppercase">
            Popular cities
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {CITIES.map((c) => (
              <Link
                key={c.slug}
                href={`/buy?city=${encodeURIComponent(c.name)}`}
                className="glass hover:text-brand rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
