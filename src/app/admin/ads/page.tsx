"use client";

import { useEffect, useState } from "react";
import { Loader2, MousePointerClick, Plus, Target } from "lucide-react";
import { toast } from "sonner";
import { AD_CAMPAIGNS, type AdCampaign } from "@/lib/data/admin";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AdminHeader } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const STATUS_STYLE: Record<string, string> = {
  live: "bg-success/12 text-success",
  paused: "bg-gold/18 text-gold-foreground dark:text-gold",
  ended: "bg-muted text-muted-foreground",
};

export default function AdminAdsPage() {
  const usingRealData = isSupabaseConfigured;
  const [loaded, setLoaded] = useState(!usingRealData);
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [advertiser, setAdvertiser] = useState("");
  const [placement, setPlacement] = useState("");
  const [endsAt, setEndsAt] = useState("");

  const load = () => {
    void fetch("/api/admin/ads")
      .then((r) => r.json())
      .then((json: { campaigns?: AdCampaign[] }) => setCampaigns(json.campaigns ?? []))
      .finally(() => setLoaded(true));
  };

  useEffect(() => {
    if (usingRealData) load();
  }, [usingRealData]);

  const list = usingRealData ? campaigns : AD_CAMPAIGNS;
  const totalSpend = list.reduce((s, c) => s + c.spend, 0);
  const totalImpressions = list.reduce((s, c) => s + c.impressions, 0);
  const totalClicks = list.reduce((s, c) => s + c.clicks, 0);
  const ctr = totalImpressions ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0.00";

  const create = async () => {
    if (!name.trim() || !advertiser.trim() || !placement.trim() || !endsAt) {
      toast.error("Fill in every field");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          advertiser: advertiser.trim(),
          placement: placement.trim(),
          endsAt,
        }),
      });
      if (!res.ok) throw new Error(await res.text());

      toast.success("Campaign created");
      setOpen(false);
      setName("");
      setAdvertiser("");
      setPlacement("");
      setEndsAt("");
      load();
    } catch {
      toast.error("Could not create campaign");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <AdminHeader
        title="Advertisements"
        description="Builder banners, partner tiles and sponsored placements."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button
                  className="bg-brand-gradient font-semibold text-white"
                  disabled={!usingRealData}
                />
              }
            >
              <Plus className="size-4" /> New campaign
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>New campaign</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="name" className="mb-1.5 text-xs font-semibold">
                    Campaign name
                  </Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="advertiser" className="mb-1.5 text-xs font-semibold">
                    Advertiser
                  </Label>
                  <Input
                    id="advertiser"
                    value={advertiser}
                    onChange={(e) => setAdvertiser(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="placement" className="mb-1.5 text-xs font-semibold">
                    Placement
                  </Label>
                  <Input
                    id="placement"
                    placeholder="Home hero strip"
                    value={placement}
                    onChange={(e) => setPlacement(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="endsAt" className="mb-1.5 text-xs font-semibold">
                    Ends
                  </Label>
                  <Input
                    id="endsAt"
                    type="date"
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={create}
                  disabled={saving}
                  className="bg-brand-gradient font-semibold text-white"
                >
                  {saving && <Loader2 className="size-4 animate-spin" />}
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {!usingRealData && (
        <p className="text-muted-foreground mb-4 text-xs">
          This is illustrative demo data — connect Supabase to create real campaigns.
        </p>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <Stat Icon={Target} label="Impressions" value={formatNumber(totalImpressions)} />
        <Stat Icon={MousePointerClick} label="Clicks" value={formatNumber(totalClicks)} />
        <Stat Icon={Target} label="Blended CTR" value={`${ctr}%`} />
        <Stat Icon={Target} label="Ad revenue" value={formatPrice(totalSpend)} />
      </div>

      <Card className="shadow-soft overflow-hidden p-0">
        <CardContent className="p-0">
          {!loaded ? (
            <div className="bg-muted h-40 animate-pulse" />
          ) : list.length === 0 ? (
            <p className="text-muted-foreground py-12 text-center text-sm">
              No campaigns yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-secondary">
                  <TableRow>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Placement</TableHead>
                    <TableHead className="text-right">Impressions</TableHead>
                    <TableHead className="text-right">Clicks</TableHead>
                    <TableHead className="text-right">CTR</TableHead>
                    <TableHead className="text-right">Spend</TableHead>
                    <TableHead>Ends</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <p className="text-sm font-semibold">{c.name}</p>
                        <p className="text-muted-foreground text-xs">
                          {c.advertiser}
                        </p>
                      </TableCell>
                      <TableCell className="text-sm">{c.placement}</TableCell>
                      <TableCell className="text-right text-sm tabular-nums">
                        {formatNumber(c.impressions)}
                      </TableCell>
                      <TableCell className="text-right text-sm tabular-nums">
                        {formatNumber(c.clicks)}
                      </TableCell>
                      <TableCell className="text-right text-sm tabular-nums">
                        {c.impressions ? ((c.clicks / c.impressions) * 100).toFixed(2) : "0.00"}%
                      </TableCell>
                      <TableCell className="text-right text-sm font-semibold tabular-nums">
                        {formatPrice(c.spend)}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                        {formatDate(c.endsAt)}
                      </TableCell>
                      <TableCell>
                        <Badge className={`border-0 capitalize ${STATUS_STYLE[c.status]}`}>
                          {c.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function Stat({
  Icon,
  label,
  value,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <Card className="shadow-soft">
      <CardContent className="py-5">
        <span className="bg-brand/10 text-brand flex size-9 items-center justify-center rounded-xl">
          <Icon className="size-4" />
        </span>
        <p className="font-heading mt-3 text-xl font-extrabold">{value}</p>
        <p className="text-muted-foreground text-xs font-medium">{label}</p>
      </CardContent>
    </Card>
  );
}
