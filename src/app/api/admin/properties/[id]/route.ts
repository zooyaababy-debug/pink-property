import { NextResponse } from "next/server";
import { updatePropertyStatusAdmin } from "@/lib/data/properties-db";

export const runtime = "nodejs";

interface Body {
  status?: "approved" | "rejected";
}

/** Admin approve/reject action for a single listing. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body.status !== "approved" && body.status !== "rejected") {
    return NextResponse.json(
      { error: "status must be 'approved' or 'rejected'" },
      { status: 422 },
    );
  }

  const updated = await updatePropertyStatusAdmin(id, body.status);
  if (!updated) {
    return NextResponse.json(
      { error: "Could not update this listing — is Supabase configured?" },
      { status: 500 },
    );
  }

  return NextResponse.json({ property: updated });
}
