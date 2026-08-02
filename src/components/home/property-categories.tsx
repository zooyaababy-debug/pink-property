import Link from "next/link";
import {
  Building,
  Building2,
  Home,
  Hotel,
  LandPlot,
  Store,
  Trees,
  Warehouse,
} from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Stagger, StaggerItem } from "@/components/shared/motion";

const CATEGORIES = [
  { Icon: Building2, label: "Apartments", href: "/buy?type=apartment", count: "48,120" },
  { Icon: Home, label: "Villas", href: "/buy?type=villa", count: "9,430" },
  { Icon: Trees, label: "Independent houses", href: "/buy?type=independent-house", count: "12,860" },
  { Icon: Building, label: "Builder floors", href: "/buy?type=builder-floor", count: "7,210" },
  { Icon: LandPlot, label: "Plots & land", href: "/buy?type=plot", count: "5,940" },
  { Icon: Hotel, label: "Office spaces", href: "/commercial?type=office", count: "6,380" },
  { Icon: Store, label: "Retail shops", href: "/commercial?type=shop", count: "4,150" },
  { Icon: Warehouse, label: "Warehouses", href: "/commercial?type=warehouse", count: "1,780" },
];

export function PropertyCategories() {
  return (
    <section className="container-page py-16 lg:py-20">
      <SectionHeading
        eyebrow="Browse by category"
        title="Start with the kind of space you need"
        description="Residential and commercial inventory, organised so you can skip straight to what is relevant."
        align="center"
      />

      <Stagger className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {CATEGORIES.map(({ Icon, label, href, count }) => (
          <StaggerItem key={label}>
            <Link
              href={href}
              className="group bg-card shadow-soft hover:border-brand/40 hover:shadow-soft-md flex h-full flex-col items-start gap-3 rounded-2xl border p-5 transition-all"
            >
              <span className="bg-brand/10 text-brand group-hover:bg-brand flex size-12 items-center justify-center rounded-xl transition-colors group-hover:text-white">
                <Icon className="size-5.5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{label}</h3>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {count} listings
                </p>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
