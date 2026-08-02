import { NextResponse } from "next/server";
import {
  deletePropertyAdmin,
  fetchPropertyByIdAdmin,
  fetchPropertyOwnerKey,
  updatePropertyFieldsAdmin,
  type PropertyEditableFields,
} from "@/lib/data/properties-db";

export const runtime = "nodejs";

/**
 * Owner self-service on a single listing. Every write here checks the
 * caller-supplied `ownerKey` against the row's stored `owner_key` before
 * touching anything — this app has no bridged Supabase session, so this
 * request-level check is what stands in for row-level auth (consistent
 * with the rest of the API routes in this app).
 */

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const property = await fetchPropertyByIdAdmin(id);
  if (!property) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ property });
}

async function assertOwner(id: string, ownerKey: string | undefined) {
  if (!ownerKey) return "ownerKey is required";
  const actual = await fetchPropertyOwnerKey(id);
  if (actual === null) return "Listing not found";
  if (actual !== ownerKey) return "You do not own this listing";
  return null;
}

interface PatchBody extends PropertyEditableFields {
  ownerKey?: string;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let body: PatchBody;
  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const authError = await assertOwner(id, body.ownerKey);
  if (authError) return NextResponse.json({ error: authError }, { status: 403 });

  if (body.title !== undefined && body.title.trim().length < 8) {
    return NextResponse.json(
      { error: "Title must be at least 8 characters" },
      { status: 422 },
    );
  }
  if (body.price !== undefined && !(body.price > 0)) {
    return NextResponse.json({ error: "Price must be greater than 0" }, { status: 422 });
  }

  const updated = await updatePropertyFieldsAdmin(id, {
    title: body.title,
    description: body.description,
    price: body.price,
    negotiable: body.negotiable,
    images: body.images,
    status: body.status,
  });

  if (!updated) {
    return NextResponse.json({ error: "Could not update listing" }, { status: 500 });
  }
  return NextResponse.json({ property: updated });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const ownerKey = new URL(request.url).searchParams.get("ownerKey") ?? undefined;

  const authError = await assertOwner(id, ownerKey);
  if (authError) return NextResponse.json({ error: authError }, { status: 403 });

  const ok = await deletePropertyAdmin(id);
  if (!ok) {
    return NextResponse.json({ error: "Could not delete listing" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
