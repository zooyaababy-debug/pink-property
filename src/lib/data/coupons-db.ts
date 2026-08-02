import { getSupabaseAdmin, TABLES } from "@/lib/supabase";
import type { Coupon } from "@/lib/data/admin";

interface CouponRow {
  code: string;
  description: string | null;
  discount: string;
  uses: number;
  max_uses: number | null;
  expires_at: string | null;
  active: boolean;
}

function rowToCoupon(row: CouponRow): Coupon {
  return {
    code: row.code,
    description: row.description ?? "",
    discount: row.discount,
    uses: row.uses,
    maxUses: row.max_uses ?? 0,
    expiresAt: row.expires_at ?? "",
    active: row.active,
  };
}

export async function fetchAllCouponsAdmin(): Promise<Coupon[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(TABLES.coupons)
    .select("*")
    .order("expires_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch coupons", error.message);
    return [];
  }
  return (data ?? []).map(rowToCoupon);
}

export interface CouponInput {
  code: string;
  description: string;
  discount: string;
  maxUses: number;
  expiresAt: string;
}

export async function createCouponAdmin(input: CouponInput): Promise<Coupon | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.coupons)
    .insert({
      code: input.code.toUpperCase(),
      description: input.description,
      discount: input.discount,
      max_uses: input.maxUses,
      expires_at: input.expiresAt,
      uses: 0,
      active: true,
    })
    .select("*")
    .single();

  if (error) {
    console.error("Failed to create coupon", error.message);
    return null;
  }
  return rowToCoupon(data as CouponRow);
}
