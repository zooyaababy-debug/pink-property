import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { BLOG_CATEGORIES } from "@/lib/data/blog";
import { getAllPosts } from "@/lib/data/blog-source";
import { formatDate } from "@/lib/format";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SmartImage } from "@/components/shared/smart-image";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = buildMetadata({
  title: "Property Insights & Guides — Cloudaise Blog",
  description:
    "Practical guides on home loans, RERA due diligence, commercial leasing, rent vs buy maths and India's emerging property micro-markets.",
  path: "/blog",
  keywords: ["real estate blog", "property guide", "home loan tips", "RERA guide"],
});

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const allPosts = await getAllPosts();
  const posts = category
    ? allPosts.filter((p) => p.category === category)
    : allPosts;
  const [lead, ...rest] = posts;

  return (
    <>
      <div className="mesh-hero border-b">
        <div className="container-page py-12 lg:py-16">
          <span className="text-brand bg-brand/10 ring-brand/15 mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ring-1">
            Insights
          </span>
          <h1 className="font-heading max-w-3xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Read before you sign anything
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
            Loans, legal checks, leasing clauses and market timing — written by
            the advisors who handle these transactions every week, not by a
            content team.
          </p>

          <div className="mt-7 flex flex-wrap gap-2">
            <CategoryChip label="All" href="/blog" active={!category} />
            {BLOG_CATEGORIES.map((c) => (
              <CategoryChip
                key={c}
                label={c}
                href={`/blog?category=${encodeURIComponent(c)}`}
                active={category === c}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="container-page py-10 lg:py-14">
        {lead && (
          <Link
            href={`/blog/${lead.slug}`}
            className="group bg-card shadow-soft hover:shadow-soft-lg mb-8 grid overflow-hidden rounded-3xl border transition-shadow lg:grid-cols-2"
          >
            <SmartImage
              src={lead.cover}
              alt={lead.title}
              width={900}
              height={600}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              wrapperClassName="h-56 w-full lg:h-full lg:min-h-[20rem]"
              className="size-full transition-transform duration-700 group-hover:scale-105"
            />
            <div className="flex flex-col justify-center p-7 lg:p-10">
              <Badge className="bg-brand/12 text-brand w-fit border-0">
                {lead.category}
              </Badge>
              <h2 className="font-heading group-hover:text-brand mt-4 text-2xl font-extrabold text-balance transition-colors sm:text-3xl">
                {lead.title}
              </h2>
              <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                {lead.excerpt}
              </p>
              <div className="text-muted-foreground mt-6 flex items-center gap-3 text-xs">
                <SmartImage
                  src={lead.authorAvatar}
                  alt=""
                  width={64}
                  height={64}
                  sizes="32px"
                  wrapperClassName="size-8 rounded-full"
                  className="size-full"
                />
                <span className="text-foreground font-semibold">{lead.author}</span>
                <span>·</span>
                <span>{formatDate(lead.publishedAt)}</span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" /> {lead.readMinutes} min
                </span>
              </div>
            </div>
          </Link>
        )}

        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <StaggerItem key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="group bg-card shadow-soft hover:shadow-soft-lg flex h-full flex-col overflow-hidden rounded-2xl border transition-shadow"
              >
                <div className="relative">
                  <SmartImage
                    src={post.cover}
                    alt={post.title}
                    width={640}
                    height={400}
                    sizes="(max-width: 640px) 100vw, 33vw"
                    wrapperClassName="h-44 w-full"
                    className="size-full transition-transform duration-700 group-hover:scale-105"
                  />
                  <Badge className="glass-strong absolute top-3 left-3 border-0 font-semibold">
                    {post.category}
                  </Badge>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-heading group-hover:text-brand line-clamp-2 text-base leading-snug font-bold transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-muted-foreground mt-2 line-clamp-3 flex-1 text-sm">
                    {post.excerpt}
                  </p>

                  <div className="text-muted-foreground mt-5 flex items-center justify-between border-t pt-4 text-xs">
                    <span>{formatDate(post.publishedAt)}</span>
                    <span className="flex items-center gap-1">
                      {post.readMinutes} min
                      <ArrowUpRight className="group-hover:text-brand size-3.5 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
        ])}
      />
    </>
  );
}

function CategoryChip({
  label,
  href,
  active,
}: {
  label: string;
  href: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        active
          ? "bg-brand rounded-full px-4 py-2 text-sm font-semibold text-white"
          : "glass hover:text-brand rounded-full px-4 py-2 text-sm font-semibold transition-colors"
      }
    >
      {label}
    </Link>
  );
}
