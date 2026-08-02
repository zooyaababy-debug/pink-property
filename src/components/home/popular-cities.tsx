import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CITIES } from "@/lib/data/cities";
import { formatNumber } from "@/lib/format";
import { SmartImage } from "@/components/shared/smart-image";
import { SectionHeading } from "@/components/shared/section-heading";
import { Stagger, StaggerItem } from "@/components/shared/motion";

export function PopularCities() {
  return (
    <section className="container-page py-16 lg:py-20">
      <SectionHeading
        eyebrow="Where people are moving"
        title="Explore India's most active property markets"
        description="Live inventory, average rates and the localities drawing the most enquiries in each city."
        align="center"
      />

      <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CITIES.map((city) => (
          <StaggerItem key={city.slug}>
            <Link
              href={`/buy?city=${encodeURIComponent(city.name)}`}
              className="group shadow-soft hover:shadow-soft-lg relative block h-48 overflow-hidden rounded-2xl transition-shadow sm:h-56"
            >
              <SmartImage
                src={city.image}
                alt={`Property in ${city.name}`}
                fill
                sizes="(max-width: 640px) 46vw, 23vw"
                wrapperClassName="absolute inset-0 size-full"
                className="size-full transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

              <div className="absolute inset-x-4 bottom-4 text-white">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-lg font-extrabold">
                      {city.name}
                    </h3>
                    <p className="text-[0.7rem] text-white/70">{city.state}</p>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-white/20 pt-2.5">
                  <span className="text-xs font-semibold">
                    {formatNumber(city.propertyCount)}+ homes
                  </span>
                  <span className="text-[0.7rem] text-white/75">
                    ₹{formatNumber(city.avgPricePerSqft)}/sq.ft
                  </span>
                </div>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
