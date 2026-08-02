import { NextResponse } from "next/server";
import { createCouponAdmin, fetchAllCouponsAdmin, type CouponInput } from "@/lib/data/coupons-db";

export const runtime = "nodejs";

export async function GET() {
  const coupons = await fetchAllCouponsAdmin();
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  let body: Partial<CouponInput>;
  try {
    body = (await request.json()) as Partial<CouponInput>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const code = body.code?.trim();
  if (!code || code.length < 3) {
    return NextResponse.json({ error: "Code must be at least 3 characters" }, { status: 422 });
  }
  if (!body.discount?.trim()) {
    return NextResponse.json({ error: "Discount is required" }, { status: 422 });
  }
  if (!body.maxUses || body.maxUses < 1) {
    return NextResponse.json({ error: "Max uses must be at least 1" }, { status: 422 });
  }
  if (!body.expiresAt) {
    return NextResponse.json({ error: "Expiry date is required" }, { status: 422 });
  }

  const coupon = await createCouponAdmin({
    code,
    description: body.description?.trim() ?? "",
    discount: body.discount.trim(),
    maxUses: body.maxUses,
    expiresAt: body.expiresAt,
  });

  if (!coupon) {
    return NextResponse.json(
      { error: "Could not create coupon — is Supabase configured, and is the code unique?" },
      { status: 500 },
    );
  }
  return NextResponse.json({ coupon }, { status: 201 });
}
