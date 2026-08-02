import { isSupabaseConfigured } from "@/lib/supabase";
import type { BlogPost } from "@/lib/types";
import { BLOG_POSTS as STATIC_POSTS, getPost as getStaticPost } from "@/lib/data/blog";
import { fetchPublishedPostBySlug, fetchPublishedPosts } from "@/lib/data/blog-db";

/** Same prefer-real-fall-back-to-static pattern as properties-source.ts. */

let cache: { at: number; data: BlogPost[] } | null = null;
const CACHE_MS = 20_000;

export async function getAllPosts(): Promise<BlogPost[]> {
  if (!isSupabaseConfigured) return STATIC_POSTS;

  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;

  const remote = await fetchPublishedPosts();
  if (remote && remote.length > 0) {
    cache = { at: Date.now(), data: remote };
    return remote;
  }
  return STATIC_POSTS;
}

export async function getPostAny(slug: string): Promise<BlogPost | undefined> {
  if (isSupabaseConfigured) {
    const remote = await fetchPublishedPostBySlug(slug);
    if (remote) return remote;
  }
  return getStaticPost(slug);
}
