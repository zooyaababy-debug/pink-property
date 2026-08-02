"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Building2, ShieldCheck, TrendingUp } from "lucide-react";
import { SmartSearch } from "@/components/search/smart-search";
import { RESIDENTIAL_IMAGES } from "@/lib/data/images";
import { SmartImage } from "@/components/shared/smart-image";

const TRUST = [
  { Icon: BadgeCheck, label: "Every listing verified" },
  { Icon: ShieldCheck, label: "RERA details on record" },
  { Icon: TrendingUp, label: "Live locality pricing" },
];

const STATS = [
  { value: "1.1 Lakh+", label: "Active listings" },
  { value: "8", label: "Metro markets" },
  { value: "4,200+", label: "Verified agents" },
  { value: "₹9,800 Cr", label: "Property transacted" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Ambient background ------------------------------------------- */}
      <div className="mesh-hero pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_40rem_at_50%_-10%,transparent,var(--background)_78%)]" />

      <div className="container-page pt-14 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          {/* Copy ------------------------------------------------------ */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="glass text-brand shadow-soft inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold">
                <span className="bg-success relative flex size-1.5 rounded-full">
                  <span className="bg-success absolute inline-flex size-full animate-ping rounded-full opacity-70" />
                </span>
                Now live across 8 metro markets
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="font-heading mt-5 text-4xl leading-[1.06] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.6rem]"
            >
              Find the address
              <br />
              you actually{" "}
              <span className="text-brand-gradient">deserve</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed text-pretty sm:text-lg"
            >
              Search verified homes, commercial spaces and new launches with
              real floor plans, honest pricing and the paperwork checked before
              it reaches you.
            </motion.p>

            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-6 flex flex-wrap gap-x-6 gap-y-3"
            >
              {TRUST.map(({ Icon, label }) => (
                <li
                  key={label}
                  className="text-muted-foreground flex items-center gap-2 text-sm font-medium"
                >
                  <Icon className="text-brand size-4" />
                  {label}
                </li>
              ))}
            </motion.ul>
          </div>

          {/* Collage --------------------------------------------------- */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto hidden w-full max-w-lg lg:block"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-8">
                <SmartImage
                  src={RESIDENTIAL_IMAGES[0]}
                  alt="Modern apartment exterior"
                  width={420}
                  height={520}
                  priority
                  sizes="(max-width: 1024px) 0px, 20vw"
                  wrapperClassName="shadow-soft-lg h-56 w-full rounded-3xl"
                  className="size-full"
                />
                <SmartImage
                  src={RESIDENTIAL_IMAGES[4]}
                  alt="Landscaped residential community"
                  width={420}
                  height={380}
                  sizes="(max-width: 1024px) 0px, 20vw"
                  wrapperClassName="shadow-soft-lg h-40 w-full rounded-3xl"
                  className="size-full"
                />
              </div>
              <div className="space-y-4">
                <SmartImage
                  src={RESIDENTIAL_IMAGES[2]}
                  alt="Villa with private garden"
                  width={420}
                  height={380}
                  priority
                  sizes="(max-width: 1024px) 0px, 20vw"
                  wrapperClassName="shadow-soft-lg h-40 w-full rounded-3xl"
                  className="size-full"
                />
                <SmartImage
                  src={RESIDENTIAL_IMAGES[7]}
                  alt="High-rise city apartment"
                  width={420}
                  height={520}
                  sizes="(max-width: 1024px) 0px, 20vw"
                  wrapperClassName="shadow-soft-lg h-56 w-full rounded-3xl"
                  className="size-full"
                />
              </div>
            </div>

            {/* Floating price card */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="glass-strong shadow-soft-lg absolute -bottom-5 -left-6 rounded-2xl px-4 py-3"
            >
              <p className="text-muted-foreground text-[0.68rem] font-bold tracking-wide uppercase">
                Avg. price · Whitefield
              </p>
              <p className="font-heading mt-0.5 text-lg font-extrabold">
                ₹9,240
                <span className="text-muted-foreground text-xs font-medium">
                  {" "}
                  / sq.ft
                </span>
              </p>
              <p className="text-success mt-0.5 flex items-center gap-1 text-xs font-semibold">
                <TrendingUp className="size-3.5" /> 6.4% YoY
              </p>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="glass-strong shadow-soft-lg absolute -top-4 -right-5 flex items-center gap-2.5 rounded-2xl px-4 py-3"
            >
              <span className="bg-brand/12 text-brand flex size-9 items-center justify-center rounded-xl">
                <Building2 className="size-4.5" />
              </span>
              <div>
                <p className="font-heading text-sm font-extrabold">2,847</p>
                <p className="text-muted-foreground text-[0.68rem] font-medium">
                  new this week
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Search ------------------------------------------------------ */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 lg:mt-14"
        >
          <SmartSearch />
        </motion.div>

        {/* Stats ------------------------------------------------------- */}
        <motion.dl
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.42 }}
          className="mt-10 grid grid-cols-2 gap-4 sm:mt-12 lg:grid-cols-4"
        >
          {STATS.map((s) => (
            <div
              key={s.label}
              className="glass shadow-soft rounded-2xl px-4 py-4 text-center sm:px-5"
            >
              <dt className="font-heading text-brand text-xl font-extrabold sm:text-2xl">
                {s.value}
              </dt>
              <dd className="text-muted-foreground mt-1 text-xs font-medium sm:text-sm">
                {s.label}
              </dd>
            </div>
          ))}
        </motion.dl>

        <p className="text-muted-foreground mt-6 text-center text-xs">
          Looking to sell or rent out?{" "}
          <Link
            href="/add-property"
            className="text-brand font-semibold hover:underline"
          >
            Post your property free
          </Link>{" "}
          — it takes about four minutes.
        </p>
      </div>
    </section>
  );
}
