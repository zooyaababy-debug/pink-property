import { NextResponse } from "next/server";
import {
  deletePostAdmin,
  fetchPostBySlugAdmin,
  updatePostAdmin,
  type PostPatch,
} from "@/lib/data/blog-db";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const post = await fetchPostBySlugAdmin(slug);
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ post });
}

interface PatchBody extends Partial<Omit<PostPatch, "tags">> {
  tags?: string | string[];
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  let body: PatchBody;
  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body.title !== undefined && body.title.trim().length < 8) {
    return NextResponse.json(
      { error: "Title must be at least 8 characters" },
      { status: 422 },
    );
  }

  const tags = Array.isArray(body.tags)
    ? body.tags
    : body.tags !== undefined
      ? body.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : undefined;

  const post = await updatePostAdmin(slug, {
    title: body.title,
    excerpt: body.excerpt,
    cover: body.cover,
    category: body.category,
    author: body.author,
    authorAvatar: body.authorAvatar,
    tags,
    content: body.content,
    published: body.published,
  });

  if (!post) {
    return NextResponse.json({ error: "Could not update post" }, { status: 500 });
  }
  return NextResponse.json({ post });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const ok = await deletePostAdmin(slug);
  if (!ok) return NextResponse.json({ error: "Could not delete post" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
