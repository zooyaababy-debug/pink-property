import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

let browserClient: SupabaseClient | null = null;

/** Browser/anon client. Returns null in demo mode so callers can fall back. */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!browserClient) {
    browserClient = createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return browserClient;
}

/** Server-side client using the service role key. Never import into a client component. */
export function getSupabaseAdmin(): SupabaseClient | null {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Anon-key client for reads inside Server Components. Distinct from
 * `getSupabase()` (which persists a browser session) so it never touches
 * `window`/localStorage on the server — and distinct from the admin client
 * so ordinary page reads stay governed by RLS rather than bypassing it.
 */
export function getSupabaseServer(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  return createClient(url!, anonKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const TABLES = {
  properties: "properties",
  profiles: "profiles",
  agents: "agents",
  builders: "builders",
  projects: "projects",
  leads: "leads",
  favourites: "favourites",
  recentlyViewed: "recently_viewed",
  conversations: "conversations",
  chatMessages: "chat_messages",
  notifications: "notifications",
  payments: "payments",
  blogPosts: "blog_posts",
  coupons: "coupons",
  adCampaigns: "ad_campaigns",
  siteSettings: "site_settings",
} as const;
