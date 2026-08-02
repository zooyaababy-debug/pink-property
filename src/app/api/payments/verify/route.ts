import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdmin, TABLES } from "@/lib/supabase";
import { MEMBERSHIP_PLANS } from "@/lib/constants";

export const runtime = "nodejs";

interface VerifyBody {
  demo?: boolean;
  orderId?: string;
  paymentId?: string;
  signature?: string;
  planId?: string;
}

/**
 * Verifies a Razorpay payment signature server-side — this is the step that
 * actually proves the payment happened rather than trusting the browser.
 * Demo-mode orders (created without real Razorpay keys) skip signature
 * verification since there is no real payment to prove.
 */
export async function POST(request: Request) {
  let body: VerifyBody;
  try {
    body = (await request.json()) as VerifyBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const plan = MEMBERSHIP_PLANS.find((p) => p.id === body.planId);
  if (!plan) {
    return NextResponse.json({ error: "Unknown plan" }, { status: 404 });
  }

  if (body.demo) {
    await logPayment({ plan: plan.id, amount: plan.price, method: "Demo" });
    return NextResponse.json({ ok: true, demo: true });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret || !body.orderId || !body.paymentId || !body.signature) {
    return NextResponse.json(
      { error: "Missing payment verification details" },
      { status: 422 },
    );
  }

  const expected = createHmac("sha256", keySecret)
    .update(`${body.orderId}|${body.paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(body.signature);

  const valid =
    expectedBuf.length === actualBuf.length &&
    timingSafeEqual(expectedBuf, actualBuf);

  if (!valid) {
    return NextResponse.json(
      { error: "Payment signature could not be verified" },
      { status: 400 },
    );
  }

  await logPayment({ plan: plan.id, amount: plan.price, method: "Razorpay" });

  return NextResponse.json({ ok: true, demo: false });
}

async function logPayment(entry: { plan: string; amount: number; method: string }) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.info("[demo] payment verified", entry);
    return;
  }
  const { error } = await supabase.from(TABLES.payments).insert({
    description: `${entry.plan} membership`,
    amount: entry.amount,
    method: entry.method,
    status: "paid",
    created_at: new Date().toISOString(),
  });
  if (error) console.error("Failed to log payment", error.message);
}
