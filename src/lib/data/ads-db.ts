import { getSupabaseAdmin, TABLES } from "@/lib/supabase";
import type { AdCampaign } from "@/lib/data/admin";

interface AdCampaignRow {
  id: string;
  name: string;
  advertiser: string;
  placement: string;
  impressions: number;
  clicks: number;
  spend: number;
  status: AdCampaign["status"];
  ends_at: string | null;
}

function rowToCampaign(row: AdCampaignRow): AdCampaign {
  return {
    id: row.id,
    name: row.name,
    advertiser: row.advertiser,
    placement: row.placement,
    impressions: row.impressions,
    clicks: row.clicks,
    spend: row.spend,
    status: row.status,
    endsAt: row.ends_at ?? "",
  };
}

export async function fetchAllAdCampaignsAdmin(): Promise<AdCampaign[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(TABLES.adCampaigns)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch ad campaigns", error.message);
    return [];
  }
  return (data ?? []).map(rowToCampaign);
}

export interface AdCampaignInput {
  name: string;
  advertiser: string;
  placement: string;
  endsAt: string;
}

export async function createAdCampaignAdmin(
  input: AdCampaignInput,
): Promise<AdCampaign | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.adCampaigns)
    .insert({
      name: input.name,
      advertiser: input.advertiser,
      placement: input.placement,
      ends_at: input.endsAt,
      impressions: 0,
      clicks: 0,
      spend: 0,
      status: "live",
    })
    .select("*")
    .single();

  if (error) {
    console.error("Failed to create ad campaign", error.message);
    return null;
  }
  return rowToCampaign(data as AdCampaignRow);
}
