import Link from "next/link";
import { ArrowLeft, CalendarClock } from "lucide-react";

interface Section {
  title: string;
  body: string[];
}

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: Section[];
}) {
  return (
    <div className="container-page py-10 lg:py-14">
      <Link
        href="/"
        className="text-muted-foreground hover:text-brand mb-6 inline-flex items-center gap-1.5 text-sm font-medium"
      >
        <ArrowLeft className="size-4" /> Back to home
      </Link>

      <div className="grid gap-10 lg:grid-cols-[1fr_16rem]">
        <article className="min-w-0 max-w-3xl">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-xs">
            <CalendarClock className="size-3.5" /> Last updated {updated}
          </p>
          <p className="text-muted-foreground mt-5 leading-relaxed">{intro}</p>

          <div className="mt-10 space-y-9">
            {sections.map((section, i) => (
              <section key={section.title} id={`s-${i}`} className="scroll-mt-24">
                <h2 className="font-heading text-xl font-bold tracking-tight">
                  {i + 1}. {section.title}
                </h2>
                <div className="mt-3 space-y-3">
                  {section.body.map((para, j) => (
                    <p
                      key={j}
                      className="text-muted-foreground leading-[1.8]"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>

        <aside className="hidden lg:block">
          <nav className="bg-card shadow-soft sticky top-24 rounded-2xl border p-4">
            <p className="text-muted-foreground mb-3 text-xs font-bold tracking-wide uppercase">
              On this page
            </p>
            <ul className="space-y-1.5">
              {sections.map((s, i) => (
                <li key={s.title}>
                  <a
                    href={`#s-${i}`}
                    className="text-muted-foreground hover:text-brand block text-sm transition-colors"
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}
