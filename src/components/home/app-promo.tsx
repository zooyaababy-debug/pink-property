import { Apple, Bell, Play, ScanSearch, Smartphone, Zap } from "lucide-react";
import { Reveal } from "@/components/shared/motion";
import { SmartImage } from "@/components/shared/smart-image";
import { INTERIOR_IMAGES } from "@/lib/data/images";

const PERKS = [
  { Icon: Bell, text: "Instant alerts the moment a matching home is listed" },
  { Icon: ScanSearch, text: "Scan a building and pull up every unit for sale in it" },
  { Icon: Zap, text: "One-tap site visit scheduling with the owner or agent" },
];

export function AppPromo() {
  return (
    <section className="container-page py-16 lg:py-20">
      <Reveal>
        <div className="bg-brand-gradient shadow-soft-lg relative overflow-hidden rounded-3xl">
          {/* decorative rings */}
          <div className="pointer-events-none absolute -top-24 -right-20 size-80 rounded-full border border-white/12" />
          <div className="pointer-events-none absolute -right-8 -bottom-32 size-96 rounded-full border border-white/10" />

          <div className="relative grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-[1.15fr_0.85fr] lg:p-14">
            <div className="text-white">
              <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white">
                <Smartphone className="size-3.5" /> Cloudaise mobile
              </span>

              <h2 className="font-heading mt-5 text-3xl leading-tight font-extrabold text-balance sm:text-4xl">
                The whole market, in your pocket
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
                Save searches, get alerted before a listing hits the website,
                and book site visits without a single phone call. Works offline
                for shortlists you have already opened.
              </p>

              <ul className="mt-7 space-y-3.5">
                {PERKS.map(({ Icon, text }) => (
                  <li key={text} className="flex items-start gap-3 text-sm text-white/90">
                    <span className="glass mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg text-white">
                      <Icon className="size-4" />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <StoreButton
                  Icon={Apple}
                  top="Download on the"
                  bottom="App Store"
                />
                <StoreButton
                  Icon={Play}
                  top="Get it on"
                  bottom="Google Play"
                />
              </div>

              <p className="mt-4 text-xs text-white/60">
                Installable as a PWA too — open Cloudaise in your browser and
                choose &ldquo;Add to home screen&rdquo;.
              </p>
            </div>

            {/* Phone mockup ------------------------------------------- */}
            <div className="relative mx-auto hidden w-[15rem] lg:block">
              <div className="glass-strong rounded-[2.4rem] border-4 border-white/25 p-2.5 shadow-2xl">
                <div className="bg-background overflow-hidden rounded-[1.9rem]">
                  <div className="bg-brand-gradient relative h-40">
                    <SmartImage
                      src={INTERIOR_IMAGES[0]}
                      alt="Cloudaise app listing preview"
                      width={360}
                      height={280}
                      sizes="(max-width: 1024px) 0px, 15rem"
                      wrapperClassName="size-full"
                      className="size-full"
                    />
                  </div>
                  <div className="space-y-2.5 p-3.5">
                    <div className="bg-muted h-3 w-2/3 rounded-full" />
                    <div className="bg-muted h-3 w-full rounded-full" />
                    <div className="bg-muted h-3 w-5/6 rounded-full" />
                    <div className="grid grid-cols-2 gap-2 pt-1.5">
                      <div className="bg-muted h-14 rounded-xl" />
                      <div className="bg-muted h-14 rounded-xl" />
                    </div>
                    <div className="bg-brand h-8 rounded-lg" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function StoreButton({
  Icon,
  top,
  bottom,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  top: string;
  bottom: string;
}) {
  return (
    <button
      type="button"
      className="glass hover:bg-white/25 flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-white transition-colors"
    >
      <Icon className="size-6" />
      <span className="leading-tight">
        <span className="block text-[0.62rem] text-white/75">{top}</span>
        <span className="block text-sm font-bold">{bottom}</span>
      </span>
    </button>
  );
}
