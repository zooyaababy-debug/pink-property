import { NextResponse } from "next/server";
import { MEMBERSHIP_PLANS } from "@/lib/constants";

export const runtime = "nodejs";

interface CreateOrderBody {
  planId?: string;
}

/**
 * Creates a Razorpay order for a membership upgrade.
 *
 * In demo mode (no RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) this returns a
 * simulated order so the checkout flow can be exercised end to end without
 * a merchant account. With real keys it calls Razorpay's Orders API — the
 * client code does not need to know which mode it is in.
 */
export async function POST(request: Request) {
  let body: CreateOrderBody;
  try {
    body = (await request.json()) as CreateOrderBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const plan = MEMBERSHIP_PLANS.find((p) => p.id === body.planId);
  if (!plan) {
    return NextResponse.json({ error: "Unknown plan" }, { status: 404 });
  }
  if (plan.price <= 0) {
    return NextResponse.json(
      { error: "This plan does not require payment" },
      { status: 422 },
    );
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const amountPaise = plan.price * 100;

  if (!keyId || !keySecret) {
    return NextResponse.json({
      demo: true,
      orderId: `demo_order_${plan.id}_${Date.now()}`,
      amount: amountPaise,
      currency: "INR",
      keyId: null,
      planId: plan.id,
      planName: plan.name,
    });
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: `plan_${plan.id}_${Date.now()}`,
      notes: { planId: plan.id, planName: plan.name },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    console.error("Razorpay order creation failed", res.status, errBody);
    return NextResponse.json(
      { error: "Could not start payment. Please try again." },
      { status: 502 },
    );
  }

  const order = (await res.json()) as { id: string; amount: number; currency: string };

  return NextResponse.json({
    demo: false,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    planId: plan.id,
    planName: plan.name,
  });
}
