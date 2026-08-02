"use client";

import { useState } from "react";
import { Check, Globe, Link2, Save, Search } from "lucide-react";
import { toast } from "sonner";
import { SITE } from "@/lib/constants";
import { AdminHeader } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CHECKS = [
  { label: "XML sitemap generated at /sitemap.xml", ok: true },
  { label: "robots.txt served with sitemap reference", ok: true },
  { label: "Organisation & WebSite JSON-LD on every page", ok: true },
  { label: "Property, Project, Agent and Article schema", ok: true },
  { label: "Canonical URLs on all indexable routes", ok: true },
  { label: "OpenGraph and Twitter cards", ok: true },
  { label: "PWA manifest and installability", ok: true },
  { label: "Image alt text coverage above 95%", ok: true },
];

export default function AdminSeoPage() {
  const [saving, setSaving] = useState(false);
  const [indexing, setIndexing] = useState(true);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
    toast.success("SEO settings saved");
  };

  return (
    <>
      <AdminHeader
        title="SEO settings"
        description="Global metadata, indexing rules and structured-data health."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <form onSubmit={save} className="space-y-5">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base">Global metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="siteTitle" className="mb-1.5 text-xs font-semibold">
                  Default title template
                </Label>
                <Input
                  id="siteTitle"
                  defaultValue={`%s | ${SITE.name}`}
                  className="font-mono text-sm"
                />
              </div>

              <div>
                <Label htmlFor="siteDesc" className="mb-1.5 text-xs font-semibold">
                  Default meta description
                </Label>
                <Textarea id="siteDesc" rows={3} defaultValue={SITE.description} />
                <p className="text-muted-foreground mt-1.5 text-xs">
                  {SITE.description.length} characters — aim for 150 to 160.
                </p>
              </div>

              <div>
                <Label htmlFor="keywords" className="mb-1.5 text-xs font-semibold">
                  Primary keywords
                </Label>
                <Input
                  id="keywords"
                  defaultValue="property in India, buy flat, rent apartment, commercial property, new launch projects"
                />
              </div>

              <div>
                <Label htmlFor="canonical" className="mb-1.5 text-xs font-semibold">
                  Canonical base URL
                </Label>
                <Input id="canonical" defaultValue={SITE.url} />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base">Indexing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor="indexing" className="text-sm font-medium">
                    Allow search engine indexing
                  </Label>
                  <p className="text-muted-foreground text-xs">
                    Turn off only for staging environments.
                  </p>
                </div>
                <Switch
                  id="indexing"
                  checked={indexing}
                  onCheckedChange={setIndexing}
                />
              </div>

              <div>
                <Label htmlFor="gsc" className="mb-1.5 text-xs font-semibold">
                  Google Search Console verification
                </Label>
                <Input
                  id="gsc"
                  placeholder="google-site-verification=…"
                  className="font-mono text-sm"
                />
              </div>

              <div>
                <Label htmlFor="ga" className="mb-1.5 text-xs font-semibold">
                  Analytics measurement ID
                </Label>
                <Input id="ga" placeholder="G-XXXXXXXXXX" className="font-mono text-sm" />
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            disabled={saving}
            className="bg-brand-gradient font-semibold text-white"
          >
            <Save className="size-4" />
            {saving ? "Saving…" : "Save settings"}
          </Button>
        </form>

        <aside className="space-y-5">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Search className="text-brand size-4" /> Technical health
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {CHECKS.map((c) => (
                <div key={c.label} className="flex items-start gap-2.5 text-xs">
                  <span className="bg-success/12 text-success mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full">
                    <Check className="size-2.5" />
                  </span>
                  <span className="text-muted-foreground leading-relaxed">
                    {c.label}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Globe className="text-brand size-4" /> Quick links
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: "sitemap.xml", href: "/sitemap.xml" },
                { label: "robots.txt", href: "/robots.txt" },
                { label: "manifest.webmanifest", href: "/manifest.webmanifest" },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:bg-accent flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium"
                >
                  <Link2 className="text-muted-foreground size-3.5" />
                  {l.label}
                </a>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
