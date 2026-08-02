import { BadgeCheck, Bell, Heart, LineChart } from "lucide-react";
import { SmartImage } from "@/components/shared/smart-image";
import { RESIDENTIAL_IMAGES } from "@/lib/data/images";

const PERKS = [
  { Icon: Heart, text: "Shortlist and compare homes across devices" },
  { Icon: Bell, text: "Alerts the moment a matching listing goes live" },
  { Icon: LineChart, text: "Track leads and views on properties you post" },
  { Icon: BadgeCheck, text: "Get your listings verified for a green badge" },
];

/** Split-screen shell shared by the login and register pages. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100dvh-4.5rem)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        {children}
      </div>

      <div className="relative hidden overflow-hidden lg:block">
        <SmartImage
          src={RESIDENTIAL_IMAGES[3]}
          alt=""
          fill
          sizes="50vw"
          wrapperClassName="absolute inset-0 size-full"
          className="size-full"
        />
        <div className="bg-brand-gradient absolute inset-0 opacity-85" />
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full border border-white/12" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-[28rem] rounded-full border border-white/10" />

        <div className="relative flex h-full flex-col justify-center p-12 text-white xl:p-16">
          <blockquote className="font-heading max-w-md text-2xl leading-snug font-extrabold text-balance xl:text-[2rem]">
            &ldquo;I shortlisted eleven homes over a weekend and saw four of
            them the next week. Every one existed exactly as listed.&rdquo;
          </blockquote>
          <p className="mt-4 text-sm text-white/75">
            Aditya Krishnan · bought a 3 BHK in Whitefield
          </p>

          <ul className="mt-12 space-y-4">
            {PERKS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-white/90">
                <span className="glass flex size-9 shrink-0 items-center justify-center rounded-xl">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
