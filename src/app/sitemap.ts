import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";
import { getAllProperties } from "@/lib/data/properties-source";
import { PROJECTS } from "@/lib/data/projects";
import { AGENTS } from "@/lib/data/agents";
import { BUILDERS } from "@/lib/data/builders";
import { BLOG_POSTS } from "@/lib/data/blog";
import { CITIES } from "@/lib/data/cities";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const properties = await getAllProperties();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE.url, changeFrequency: "daily", priority: 1 },
    { url: `${SITE.url}/buy`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE.url}/rent`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE.url}/commercial`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE.url}/projects`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE.url}/agents`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE.url}/builders`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE.url}/blog`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE.url}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE.url}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE.url}/add-property`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE.url}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ].map((entry) => ({
    ...entry,
    changeFrequency:
      entry.changeFrequency as MetadataRoute.Sitemap[number]["changeFrequency"],
    lastModified: now,
  }));

  // City landing pages are query-driven but still worth submitting.
  const cityRoutes: MetadataRoute.Sitemap = CITIES.flatMap((c) => [
    {
      url: `${SITE.url}/buy?city=${encodeURIComponent(c.name)}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.75,
    },
    {
      url: `${SITE.url}/rent?city=${encodeURIComponent(c.name)}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.75,
    },
  ]);

  const propertyRoutes: MetadataRoute.Sitemap = properties.map((p) => ({
    url: `${SITE.url}/property/${p.slug}`,
    lastModified: new Date(p.createdAt),
    changeFrequency: "weekly",
    priority: p.premium || p.featured ? 0.8 : 0.6,
  }));

  const projectRoutes: MetadataRoute.Sitemap = PROJECTS.map((p) => ({
    url: `${SITE.url}/projects/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const agentRoutes: MetadataRoute.Sitemap = AGENTS.map((a) => ({
    url: `${SITE.url}/agents/${a.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const builderRoutes: MetadataRoute.Sitemap = BUILDERS.map((b) => ({
    url: `${SITE.url}/builders/${b.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((p) => ({
    url: `${SITE.url}/blog/${p.slug}`,
    lastModified: new Date(p.publishedAt),
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  return [
    ...staticRoutes,
    ...cityRoutes,
    ...propertyRoutes,
    ...projectRoutes,
    ...agentRoutes,
    ...builderRoutes,
    ...blogRoutes,
  ];
}
