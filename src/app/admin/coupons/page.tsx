"use client";

import { useEffect, useState } from "react";
import { Copy, Loader2, Plus, TicketPercent } from "lucide-react";
import { toast } from "sonner";
import { COUPONS, type Coupon } from "@/lib/data/admin";
import { formatDate } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AdminHeader } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function AdminCouponsPage() {
  const usingRealData = isSupabaseConfigured;
  const [loaded, setLoaded] = useState(!usingRealData);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discount, setDiscount] = useState("");
  const [maxUses, setMaxUses] = useState("100");
  const [expiresAt, setExpiresAt] = useState("");

  const load = () => {
    void fetch("/api/admin/coupons")
      .then((r) => r.json())
      .then((json: { coupons?: Coupon[] }) => setCoupons(json.coupons ?? []))
      .finally(() => setLoaded(true));
  };

  useEffect(() => {
    if (usingRealData) load();
  }, [usingRealData]);

  const list = usingRealData ? coupons : COUPONS;

  const create = async () => {
    if (code.trim().length < 3) {
      toast.error("Code must be at least 3 characters");
      return;
    }
    if (!discount.trim()) {
      toast.error("Enter a discount, e.g. 25% or ₹500");
      return;
    }
    if (!expiresAt) {
      toast.error("Pick an expiry date");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          description: description.trim(),
          discount: discount.trim(),
          maxUses: Number(maxUses) || 100,
          expiresAt,
        }),
      });
      if (!res.ok) throw new Error(await res.text());

      toast.success("Coupon created");
      setOpen(false);
      setCode("");
      setDescription("");
      setDiscount("");
      setMaxUses("100");
      setExpiresAt("");
      load();
    } catch {
      toast.error("Could not create coupon", {
        description: "The code may already be in use.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <AdminHeader
        title="Coupons"
        description="Promotional codes for memberships, featured slots and verification."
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
              <Plus className="size-4" /> Create coupon
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create coupon</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="code" className="mb-1.5 text-xs font-semibold">
                    Code
                  </Label>
                  <Input
                    id="code"
                    placeholder="LAUNCH50"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <Label htmlFor="discount" className="mb-1.5 text-xs font-semibold">
                    Discount
                  </Label>
                  <Input
                    id="discount"
                    placeholder="25% or ₹500"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="mb-1.5 text-xs font-semibold">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="maxUses" className="mb-1.5 text-xs font-semibold">
                      Max uses
                    </Label>
                    <Input
                      id="maxUses"
                      inputMode="numeric"
                      value={maxUses}
                      onChange={(e) => setMaxUses(e.target.value.replace(/\D/g, ""))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="expiresAt" className="mb-1.5 text-xs font-semibold">
                      Expires
                    </Label>
                    <Input
                      id="expiresAt"
                      type="date"
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                    />
                  </div>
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
          This is illustrative demo data — connect Supabase to create real coupons.
        </p>
      )}

      {!loaded ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="bg-muted h-40 animate-pulse rounded-2xl" />
          <div className="bg-muted h-40 animate-pulse rounded-2xl" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((c) => (
            <Card
              key={c.code}
              className={c.active ? "shadow-soft" : "shadow-soft opacity-70"}
            >
              <CardContent className="py-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="bg-brand/10 text-brand flex size-10 items-center justify-center rounded-xl">
                      <TicketPercent className="size-5" />
                    </span>
                    <div>
                      <p className="font-heading text-base font-extrabold tracking-wide">
                        {c.code}
                      </p>
                      <p className="text-brand text-xs font-semibold">
                        {c.discount} off
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Badge
                      className={
                        c.active
                          ? "bg-success/12 text-success border-0"
                          : "bg-muted text-muted-foreground border-0"
                      }
                    >
                      {c.active ? "Active" : "Expired"}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Copy code ${c.code}`}
                      onClick={() => {
                        void navigator.clipboard.writeText(c.code);
                        toast.success(`Copied ${c.code}`);
                      }}
                    >
                      <Copy className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <p className="text-muted-foreground mt-3.5 text-sm">
                  {c.description}
                </p>

                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="text-muted-foreground">Redemptions</span>
                    <span className="font-semibold tabular-nums">
                      {c.uses} / {c.maxUses}
                    </span>
                  </div>
                  <Progress value={(c.uses / c.maxUses) * 100} trackClassName="h-2" />
                </div>

                <p className="text-muted-foreground mt-3 text-xs">
                  Valid until {formatDate(c.expiresAt)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
