"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { SiteSettings } from "@/lib/data/site-settings-db";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data/site-settings-source";
import { AdminHeader } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminSiteContentPage() {
  const usingRealData = isSupabaseConfigured;
  const [loaded, setLoaded] = useState(!usingRealData);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    if (!usingRealData) return;
    void fetch("/api/admin/site-settings")
      .then((r) => r.json())
      .then((json: { settings?: SiteSettings }) => {
        if (json.settings) setSettings(json.settings);
      })
      .finally(() => setLoaded(true));
  }, [usingRealData]);

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }));

  const setStat = (i: number, field: "value" | "label", value: string) =>
    setSettings((s) => ({
      ...s,
      stats: s.stats.map((stat, idx) => (idx === i ? { ...stat, [field]: value } : stat)),
    }));

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/site-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error(await res.text());
      toast.success("Site content updated", {
        description: "Changes are live on the site immediately.",
      });
    } catch {
      toast.error("Could not save changes", {
        description: "Please try again in a moment.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) {
    return (
      <>
        <AdminHeader title="Site content" />
        <Skeleton className="h-96 rounded-2xl" />
      </>
    );
  }

  return (
    <>
      <AdminHeader
        title="Site content"
        description="Homepage text, contact details and social links — edited here, live everywhere."
        action={
          <Button
            onClick={save}
            disabled={saving || !usingRealData}
            className="bg-brand-gradient font-semibold text-white"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save changes
          </Button>
        }
      />

      {!usingRealData && (
        <p className="text-muted-foreground mb-4 text-xs">
          This form is illustrative — connect Supabase to save real changes to the live site.
        </p>
      )}

      <div className="space-y-5">
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">Homepage hero</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="heroEyebrow" className="mb-1.5 text-xs font-semibold">
                Badge text (above the headline)
              </Label>
              <Input
                id="heroEyebrow"
                value={settings.heroEyebrow}
                onChange={(e) => set("heroEyebrow", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="heroSubheading" className="mb-1.5 text-xs font-semibold">
                Subheading paragraph
              </Label>
              <Textarea
                id="heroSubheading"
                rows={3}
                value={settings.heroSubheading}
                onChange={(e) => set("heroSubheading", e.target.value)}
              />
            </div>

            <div>
              <Label className="mb-2 block text-xs font-semibold">Stats row (4 cards)</Label>
              <div className="grid gap-3 sm:grid-cols-2">
                {settings.stats.map((stat, i) => (
                  <div key={i} className="bg-secondary/50 flex gap-2 rounded-xl p-3">
                    <Input
                      aria-label={`Stat ${i + 1} value`}
                      placeholder="Value, e.g. 1.1 Lakh+"
                      value={stat.value}
                      onChange={(e) => setStat(i, "value", e.target.value)}
                      className="w-2/5"
                    />
                    <Input
                      aria-label={`Stat ${i + 1} label`}
                      placeholder="Label, e.g. Active listings"
                      value={stat.label}
                      onChange={(e) => setStat(i, "label", e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">About text</CardTitle>
          </CardHeader>
          <CardContent>
            <Label htmlFor="description" className="mb-1.5 text-xs font-semibold">
              Site description (footer &amp; search-engine summary)
            </Label>
            <Textarea
              id="description"
              rows={3}
              value={settings.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">Contact details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="address" className="mb-1.5 text-xs font-semibold">
                Office address
              </Label>
              <Input
                id="address"
                value={settings.address}
                onChange={(e) => set("address", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="phone" className="mb-1.5 text-xs font-semibold">
                Phone
              </Label>
              <Input
                id="phone"
                value={settings.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="email" className="mb-1.5 text-xs font-semibold">
                Email
              </Label>
              <Input
                id="email"
                value={settings.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="whatsapp" className="mb-1.5 text-xs font-semibold">
                WhatsApp number (digits only, with country code)
              </Label>
              <Input
                id="whatsapp"
                value={settings.whatsapp}
                onChange={(e) => set("whatsapp", e.target.value.replace(/[^\d]/g, ""))}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">Social links</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="instagram" className="mb-1.5 text-xs font-semibold">
                Instagram
              </Label>
              <Input
                id="instagram"
                value={settings.social.instagram}
                onChange={(e) =>
                  set("social", { ...settings.social, instagram: e.target.value })
                }
              />
            </div>
            <div>
              <Label htmlFor="linkedin" className="mb-1.5 text-xs font-semibold">
                LinkedIn
              </Label>
              <Input
                id="linkedin"
                value={settings.social.linkedin}
                onChange={(e) =>
                  set("social", { ...settings.social, linkedin: e.target.value })
                }
              />
            </div>
            <div>
              <Label htmlFor="x" className="mb-1.5 text-xs font-semibold">
                X (Twitter)
              </Label>
              <Input
                id="x"
                value={settings.social.x}
                onChange={(e) => set("social", { ...settings.social, x: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="youtube" className="mb-1.5 text-xs font-semibold">
                YouTube
              </Label>
              <Input
                id="youtube"
                value={settings.social.youtube}
                onChange={(e) =>
                  set("social", { ...settings.social, youtube: e.target.value })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={save}
          disabled={saving || !usingRealData}
          className="bg-brand-gradient font-semibold text-white"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save changes
        </Button>
      </div>
    </>
  );
}
