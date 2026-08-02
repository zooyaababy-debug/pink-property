import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { BLOG_POSTS } from "@/lib/data/blog";
import { formatDate } from "@/lib/format";
import { SmartImage } from "@/components/shared/smart-image";
import { SectionHeading } from "@/components/shared/section-heading";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";

export function LatestBlogs() {
  return (
    <section className="container-page py-16 lg:py-20">
      <SectionHeading
        eyebrow="Insights"
        title="Read before you sign anything"
        description="Practical guides on loans, RERA, leasing and market timing — written by the advisors who work these deals daily."
        href="/blog"
        hrefLabel="All articles"
      />

      <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {BLOG_POSTS.slice(0, 3).map((post) => (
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
                <h3 className="font-heading group-hover:text-brand line-clamp-2 text-base leading-snug font-bold transition-colors">
                  {post.title}
                </h3>
                <p className="text-muted-foreground mt-2 line-clamp-2 text-sm">
                  {post.excerpt}
                </p>

                <div className="text-muted-foreground mt-auto flex items-center justify-between gap-2 border-t pt-4 text-xs">
                  <span className="flex items-center gap-2">
                    <SmartImage
                      src={post.authorAvatar}
                      alt=""
                      width={48}
                      height={48}
                      sizes="24px"
                      wrapperClassName="size-6 rounded-full"
                      className="size-full"
                    />
                    {post.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5" /> {post.readMinutes} min
                  </span>
                </div>

                <p className="text-muted-foreground mt-2 flex items-center justify-between text-[0.7rem]">
                  {formatDate(post.publishedAt)}
                  <ArrowUpRight className="group-hover:text-brand size-3.5 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </p>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
