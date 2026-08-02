/**
 * Client-side record of payments made by the current demo user, so the
 * "Payment History" page reflects a real membership upgrade immediately.
 * Swap for a `select * from payments where profile_id = ...` query once
 * Supabase auth is wired up — the shape matches the `payments` table.
 */

export interface LocalPayment {
  id: string;
  invoice: string;
  description: string;
  amount: number;
  method: string;
  at: string;
  status: "paid" | "pending" | "refunded";
}

const KEY = "cloudaise.my-payments";

export function readLocalPayments(): LocalPayment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as LocalPayment[]) : [];
  } catch {
    return [];
  }
}

export function recordLocalPayment(entry: {
  description: string;
  amount: number;
  method: string;
}): LocalPayment {
  const payment: LocalPayment = {
    id: crypto.randomUUID(),
    invoice: `CLD-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000 + 1000)}`,
    description: entry.description,
    amount: entry.amount,
    method: entry.method,
    at: new Date().toISOString(),
    status: "paid",
  };

  const existing = readLocalPayments();
  window.localStorage.setItem(KEY, JSON.stringify([payment, ...existing]));
  return payment;
}
