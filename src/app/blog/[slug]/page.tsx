import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Tag } from "lucide-react";
import { BLOG_POSTS } from "@/lib/data/blog";
import { getAllPosts, getPostAny } from "@/lib/data/blog-source";
import { formatDate } from "@/lib/format";
import { articleSchema, breadcrumbSchema, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamicParams = true;

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostAny(slug);
  if (!post)
    return buildMetadata({ title: "Article not found", description: "", noIndex: true });

  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.cover,
    type: "article",
    keywords: post.tags,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostAny(slug);
  if (!post) notFound();

  const allPosts = await getAllPosts();
  const related = allPosts.filter(
    (p) => p.slug !== post.slug && p.category === post.category,
  ).slice(0, 3);
  const fallbackRelated = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      <article className="container-page py-8 lg:py-12">
        <Link
          href="/blog"
          className="text-muted-foreground hover:text-brand mb-6 inline-flex items-center gap-1.5 text-sm font-medium"
        >
          <ArrowLeft className="size-4" /> All articles
        </Link>

        <div className="mx-auto max-w-3xl">
          <Badge className="bg-brand/12 text-brand border-0">{post.category}</Badge>

          <h1 className="font-heading mt-4 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
            {post.title}
          </h1>

          <p className="text-muted-foreground mt-4 text-base leading-relaxed">
            {post.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-y py-4">
            <SmartImage
              src={post.authorAvatar}
              alt=""
              width={80}
              height={80}
              sizes="40px"
              wrapperClassName="size-10 rounded-full"
              className="size-full"
            />
            <div className="mr-auto">
              <p className="text-sm font-semibold">{post.author}</p>
              <p className="text-muted-foreground text-xs">
                {formatDate(post.publishedAt)}
              </p>
            </div>
            <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <Clock className="size-3.5" /> {post.readMinutes} min read
            </span>
          </div>
        </div>

        <SmartImage
          src={post.cover}
          alt={post.title}
          width={1400}
          height={760}
          priority
          sizes="(max-width: 1024px) 100vw, 60rem"
          wrapperClassName="shadow-soft-lg mx-auto mt-8 h-56 w-full max-w-4xl rounded-3xl sm:h-96"
          className="size-full"
        />

        {/* Body ------------------------------------------------------- */}
        <div className="mx-auto mt-10 max-w-3xl">
          <Prose content={post.content} />

          <div className="mt-10 flex flex-wrap items-center gap-2 border-t pt-6">
            <Tag className="text-muted-foreground size-4" />
            {post.tags.map((t) => (
              <Badge key={t} variant="secondary">
                {t}
              </Badge>
            ))}
          </div>

          <div className="bg-brand-gradient shadow-soft-lg mt-10 rounded-3xl p-7 text-white sm:p-9">
            <h2 className="font-heading text-xl font-extrabold text-balance sm:text-2xl">
              Ready to put this into practice?
            </h2>
            <p className="mt-2 max-w-lg text-sm text-white/85">
              Search verified listings with RERA details, floor plans and EMI
              tools built into every property page.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                asChild
                className="border-0 bg-white font-semibold text-[color:var(--brand)] hover:bg-white/90"
              >
                <Link href="/buy">Browse properties</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-white/40 bg-transparent font-semibold text-white hover:bg-white/15"
              >
                <Link href="/add-property">Post your property</Link>
              </Button>
            </div>
          </div>
        </div>
      </article>

      {/* Related ------------------------------------------------------ */}
      <section className="container-page pb-14">
        <h2 className="font-heading mb-6 text-xl font-bold">Keep reading</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {(related.length ? related : fallbackRelated).map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="group bg-card shadow-soft hover:shadow-soft-lg overflow-hidden rounded-2xl border transition-shadow"
            >
              <SmartImage
                src={p.cover}
                alt={p.title}
                width={520}
                height={340}
                sizes="(max-width: 640px) 100vw, 33vw"
                wrapperClassName="h-36 w-full"
                className="size-full transition-transform duration-700 group-hover:scale-105"
              />
              <div className="p-4">
                <Badge variant="secondary" className="text-[0.68rem]">
                  {p.category}
                </Badge>
                <h3 className="font-heading group-hover:text-brand mt-2 line-clamp-2 text-sm font-bold transition-colors">
                  {p.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <JsonLd
        data={[
          articleSchema(post),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Blog", url: "/blog" },
            { name: post.title, url: `/blog/${post.slug}` },
          ]),
        ]}
      />
    </>
  );
}

/**
 * Minimal markdown renderer for the article bodies: `##` headings,
 * blank-line-separated paragraphs. Keeps the bundle free of a parser for
 * content we author ourselves.
 */
function Prose({ content }: { content: string }) {
  const blocks = content.trim().split(/\n{2,}/);

  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) {
          return (
            <h2
              key={i}
              className="font-heading pt-4 text-xl font-bold tracking-tight sm:text-2xl"
            >
              {block.slice(3)}
            </h2>
          );
        }
        return (
          <p key={i} className="text-muted-foreground leading-[1.8]">
            {block}
          </p>
        );
      })}
    </div>
  );
}
