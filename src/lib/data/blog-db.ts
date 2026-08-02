import { getSupabaseAdmin, getSupabaseServer, TABLES } from "@/lib/supabase";
import type { BlogPost } from "@/lib/types";

/** Supabase-backed reads/writes for `blog_posts`, mirroring properties-db.ts. */

interface PostRow {
  slug: string;
  title: string;
  excerpt: string | null;
  cover: string | null;
  category: string | null;
  author: string | null;
  author_avatar: string | null;
  tags: string[] | null;
  read_minutes: number | null;
  content: string | null;
  published: boolean;
  published_at: string;
}

export interface AdminBlogPost extends BlogPost {
  published: boolean;
}

function rowToPost(row: PostRow): AdminBlogPost {
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt ?? "",
    cover: row.cover ?? "",
    category: row.category ?? "General",
    author: row.author ?? "",
    authorAvatar: row.author_avatar ?? "",
    tags: row.tags ?? [],
    readMinutes: row.read_minutes ?? Math.max(1, Math.round((row.content?.length ?? 0) / 1200)),
    content: row.content ?? "",
    publishedAt: row.published_at,
    published: row.published,
  };
}

/** Published posts only, newest first — for the public /blog pages. */
export async function fetchPublishedPosts(): Promise<BlogPost[] | null> {
  const supabase = getSupabaseServer();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.blogPosts)
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch blog posts", error.message);
    return null;
  }
  return (data ?? []).map(rowToPost);
}

export async function fetchPublishedPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = getSupabaseServer();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.blogPosts)
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error || !data) return null;
  return rowToPost(data as PostRow);
}

/** Every post regardless of published state — the admin listing. */
export async function fetchAllPostsAdmin(): Promise<AdminBlogPost[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(TABLES.blogPosts)
    .select("*")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch posts (admin)", error.message);
    return [];
  }
  return (data ?? []).map(rowToPost);
}

export async function fetchPostBySlugAdmin(slug: string): Promise<AdminBlogPost | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.blogPosts)
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return rowToPost(data as PostRow);
}

export interface PostInput {
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  category: string;
  author: string;
  authorAvatar: string;
  tags: string[];
  content: string;
  published: boolean;
}

export async function createPostAdmin(input: PostInput): Promise<AdminBlogPost | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.blogPosts)
    .insert({
      slug: input.slug,
      title: input.title,
      excerpt: input.excerpt,
      cover: input.cover,
      category: input.category,
      author: input.author,
      author_avatar: input.authorAvatar,
      tags: input.tags,
      read_minutes: Math.max(1, Math.round(input.content.length / 1200)),
      content: input.content,
      published: input.published,
      published_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error) {
    console.error("Failed to create post", error.message);
    return null;
  }
  return rowToPost(data as PostRow);
}

export type PostPatch = Partial<Omit<PostInput, "slug">>;

export async function updatePostAdmin(
  slug: string,
  patch: PostPatch,
): Promise<AdminBlogPost | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const row: Record<string, unknown> = {};
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.excerpt !== undefined) row.excerpt = patch.excerpt;
  if (patch.cover !== undefined) row.cover = patch.cover;
  if (patch.category !== undefined) row.category = patch.category;
  if (patch.author !== undefined) row.author = patch.author;
  if (patch.authorAvatar !== undefined) row.author_avatar = patch.authorAvatar;
  if (patch.tags !== undefined) row.tags = patch.tags;
  if (patch.content !== undefined) {
    row.content = patch.content;
    row.read_minutes = Math.max(1, Math.round(patch.content.length / 1200));
  }
  if (patch.published !== undefined) row.published = patch.published;

  const { data, error } = await supabase
    .from(TABLES.blogPosts)
    .update(row)
    .eq("slug", slug)
    .select("*")
    .single();

  if (error) {
    console.error("Failed to update post", error.message);
    return null;
  }
  return rowToPost(data as PostRow);
}

export async function deletePostAdmin(slug: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return false;

  const { error } = await supabase.from(TABLES.blogPosts).delete().eq("slug", slug);
  if (error) {
    console.error("Failed to delete post", error.message);
    return false;
  }
  return true;
}
