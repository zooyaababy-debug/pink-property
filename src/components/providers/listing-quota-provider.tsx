"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { FREE_LISTING_LIMIT, MEMBERSHIP_PLANS } from "@/lib/constants";

/**
 * Tracks how many listings the current owner has posted THIS CALENDAR MONTH
 * and whether they are on a paid plan, so the add-property flow can enforce
 * a monthly free-tier cap: 5 free listings per month, then either wait for
 * next month's reset or upgrade for a higher monthly quota.
 *
 * This is demo-mode state backed by localStorage, keyed by month so it
 * resets automatically on the 1st. Swap `postedThisMonth` for a
 * `count(*) from properties where owner_profile_id = ... and created_at >=
 * date_trunc('month', now())` query and `planId` for the profile's
 * `membership_plan` column once Supabase auth is wired up — the gating
 * logic below stays identical.
 */

const KEYS = {
  usage: "cloudaise.listings-usage", // { month: "2026-08", count: number }
  planId: "cloudaise.membership-plan",
} as const;

interface UsageRecord {
  month: string;
  count: number;
}

interface ListingQuotaValue {
  ready: boolean;
  postedThisMonth: number;
  planId: string;
  planName: string;
  monthlyLimit: number;
  remaining: number;
  canPost: boolean;
  /** First day of next month, when the free quota resets. */
  resetsAt: Date;
  recordListingPosted: () => void;
  upgradeToPlan: (planId: string) => void;
}

const ListingQuotaContext = createContext<ListingQuotaValue | null>(null);

function currentMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function startOfNextMonth(): Date {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 1);
}

function readUsage(): UsageRecord {
  const month = currentMonthKey();
  if (typeof window === "undefined") return { month, count: 0 };
  try {
    const raw = window.localStorage.getItem(KEYS.usage);
    const parsed = raw ? (JSON.parse(raw) as UsageRecord) : null;
    // A stored record from a previous month means the quota has reset.
    if (parsed && parsed.month === month) return parsed;
  } catch {
    /* corrupt storage — fall through to a fresh record */
  }
  return { month, count: 0 };
}

/** Monthly posting quota per plan. Paid plans renew the same way — a fresh allowance each billing month. */
const MONTHLY_LIMITS: Record<string, number> = {
  starter: FREE_LISTING_LIMIT,
  growth: 25,
  elite: 200,
};

export function ListingQuotaProvider({ children }: { children: React.ReactNode }) {
  const [usage, setUsage] = useState<UsageRecord>({ month: currentMonthKey(), count: 0 });
  const [planId, setPlanId] = useState("starter");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUsage(readUsage());
    setPlanId(window.localStorage.getItem(KEYS.planId) ?? "starter");
    setReady(true);
  }, []);

  const plan = MEMBERSHIP_PLANS.find((p) => p.id === planId) ?? MEMBERSHIP_PLANS[0];
  const monthlyLimit = MONTHLY_LIMITS[planId] ?? FREE_LISTING_LIMIT;
  const remaining = Math.max(0, monthlyLimit - usage.count);
  const canPost = usage.count < monthlyLimit;

  const recordListingPosted = useCallback(() => {
    const month = currentMonthKey();
    setUsage((prev) => {
      // Roll over to a fresh month if the app was left open across midnight on the 1st.
      const base = prev.month === month ? prev : { month, count: 0 };
      const next = { month, count: base.count + 1 };
      window.localStorage.setItem(KEYS.usage, JSON.stringify(next));
      return next;
    });
  }, []);

  const upgradeToPlan = useCallback((nextPlanId: string) => {
    setPlanId(nextPlanId);
    window.localStorage.setItem(KEYS.planId, nextPlanId);
  }, []);

  const value = useMemo<ListingQuotaValue>(
    () => ({
      ready,
      postedThisMonth: usage.count,
      planId,
      planName: plan.name,
      monthlyLimit,
      remaining,
      canPost,
      resetsAt: startOfNextMonth(),
      recordListingPosted,
      upgradeToPlan,
    }),
    [
      ready,
      usage.count,
      planId,
      plan.name,
      monthlyLimit,
      remaining,
      canPost,
      recordListingPosted,
      upgradeToPlan,
    ],
  );

  return (
    <ListingQuotaContext.Provider value={value}>
      {children}
    </ListingQuotaContext.Provider>
  );
}

export function useListingQuota(): ListingQuotaValue {
  const ctx = useContext(ListingQuotaContext);
  if (!ctx)
    throw new Error("useListingQuota must be used inside <ListingQuotaProvider>");
  return ctx;
}
