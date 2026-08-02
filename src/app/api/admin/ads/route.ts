import { NextResponse } from "next/server";
import { createAdCampaignAdmin, fetchAllAdCampaignsAdmin, type AdCampaignInput } from "@/lib/data/ads-db";

export const runtime = "nodejs";

export async function GET() {
  const campaigns = await fetchAllAdCampaignsAdmin();
  return NextResponse.json({ campaigns });
}

export async function POST(request: Request) {
  let body: Partial<AdCampaignInput>;
  try {
    body = (await request.json()) as Partial<AdCampaignInput>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.name?.trim()) {
    return NextResponse.json({ error: "Campaign name is required" }, { status: 422 });
  }
  if (!body.advertiser?.trim()) {
    return NextResponse.json({ error: "Advertiser is required" }, { status: 422 });
  }
  if (!body.placement?.trim()) {
    return NextResponse.json({ error: "Placement is required" }, { status: 422 });
  }
  if (!body.endsAt) {
    return NextResponse.json({ error: "End date is required" }, { status: 422 });
  }

  const campaign = await createAdCampaignAdmin({
    name: body.name.trim(),
    advertiser: body.advertiser.trim(),
    placement: body.placement.trim(),
    endsAt: body.endsAt,
  });

  if (!campaign) {
    return NextResponse.json(
      { error: "Could not create campaign — is Supabase configured?" },
      { status: 500 },
    );
  }
  return NextResponse.json({ campaign }, { status: 201 });
}
