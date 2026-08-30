import { NextResponse } from "next/server";
import {
  fetchSiteSettingsAdmin,
  updateSiteSettings,
  type SiteSettingsPatch,
} from "@/lib/data/site-settings-db";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data/site-settings-source";

export const runtime = "nodejs";

/** Returns the saved overrides merged onto the built-in defaults, so the admin form always has something to show. */
export async function GET() {
  const overrides = await fetchSiteSettingsAdmin();
  const settings = {
    ...DEFAULT_SITE_SETTINGS,
    ...overrides,
    social: { ...DEFAULT_SITE_SETTINGS.social, ...overrides?.social },
  };
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  let body: SiteSettingsPatch;
  try {
    body = (await request.json()) as SiteSettingsPatch;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const ok = await updateSiteSettings(body);
  if (!ok) {
    return NextResponse.json(
      { error: "Could not save settings — is Supabase configured?" },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true });
}
