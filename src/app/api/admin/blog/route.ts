import { NextResponse } from "next/server";
import { createPostAdmin, fetchAllPostsAdmin, type PostInput } from "@/lib/data/blog-db";
import { slugify } from "@/lib/format";

export const runtime = "nodejs";

export async function GET() {
  const posts = await fetchAllPostsAdmin();
  return NextResponse.json({ posts });
}

interface DraftBody extends Partial<Omit<PostInput, "slug" | "tags">> {
  tags?: string | string[];
}

export async function POST(request: Request) {
  let body: DraftBody;
  try {
    body = (await request.json()) as DraftBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.title || body.title.trim().length < 8) {
    return NextResponse.json(
      { error: "Title must be at least 8 characters" },
      { status: 422 },
    );
  }
  if (!body.content || body.content.trim().length < 40) {
    return NextResponse.json(
      { error: "Content must be at least 40 characters" },
      { status: 422 },
    );
  }

  const tags = Array.isArray(body.tags)
    ? body.tags
    : (body.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean);

  const post = await createPostAdmin({
    slug: `${slugify(body.title)}-${Date.now().toString(36)}`,
    title: body.title.trim(),
    excerpt: body.excerpt?.trim() || body.content.slice(0, 140).trim(),
    cover: body.cover?.trim() || "",
    category: body.category?.trim() || "General",
    author: body.author?.trim() || "Editorial team",
    authorAvatar: body.authorAvatar?.trim() || "",
    tags,
    content: body.content.trim(),
    published: body.published ?? true,
  });

  if (!post) {
    return NextResponse.json(
      { error: "Could not create post — is Supabase configured?" },
      { status: 500 },
    );
  }
  return NextResponse.json({ post }, { status: 201 });
}
