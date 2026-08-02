/**
 * Razorpay checkout — the standard payment gateway for Indian SaaS/marketplaces
 * (UPI, cards, netbanking, wallets all work through one integration).
 *
 * Without NEXT_PUBLIC_RAZORPAY_KEY_ID configured, `isRazorpayConfigured` is
 * false and the membership upgrade flow runs in demo mode: the order and
 * verification API routes simulate success immediately, so the whole
 * "pay and unlock your quota" flow is testable with zero setup. Add real
 * Razorpay keys (free to generate in test mode at dashboard.razorpay.com) to
 * switch to actual checkout — no other code changes needed.
 */

export const isRazorpayConfigured = Boolean(
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
);

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: { ondismiss?: () => void };
}

let scriptPromise: Promise<boolean> | null = null;

/** Loads checkout.js once and caches the promise across calls. */
export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  return scriptPromise;
}

export const BRAND_HEX = "#4B3FA8";
