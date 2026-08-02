"use client";

import { useState } from "react";
import { BadgeCheck, Loader2, MailCheck, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { CITIES } from "@/lib/data/cities";
import { useAuth } from "@/components/providers/auth-provider";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ProfilePage() {
  const { user, resendVerification } = useAuth();
  const [saving, setSaving] = useState(false);
  const [city, setCity] = useState("Bangalore");
  const [alerts, setAlerts] = useState({
    email: true,
    whatsapp: true,
    priceDrops: true,
    newMatches: false,
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // Persist to `profiles` in Supabase once a project is connected.
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    toast.success("Profile updated");
  };

  return (
    <>
      <DashboardHeader
        title="My profile"
        description="Your details, notification preferences and account security."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base">Personal details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={save} className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="ring-brand/15 size-16 ring-4">
                    <AvatarImage src={user?.photoURL} alt="" />
                    <AvatarFallback className="bg-brand/12 text-brand text-lg font-bold">
                      {(user?.name ?? "GU").slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <Button type="button" variant="outline" size="sm">
                      Change photo
                    </Button>
                    <p className="text-muted-foreground mt-1.5 text-xs">
                      JPG or PNG, at least 200×200px
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="name" className="mb-1.5 text-xs font-semibold">
                      Full name
                    </Label>
                    <Input id="name" defaultValue={user?.name ?? ""} />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="mb-1.5 text-xs font-semibold">
                      Phone
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      defaultValue={user?.phone ?? ""}
                      placeholder="+91 98100 00000"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email" className="mb-1.5 text-xs font-semibold">
                    Email
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="email"
                      type="email"
                      defaultValue={user?.email ?? ""}
                      className="flex-1"
                    />
                    {user?.emailVerified ? (
                      <span className="bg-success/12 text-success flex items-center gap-1.5 rounded-lg px-3 text-xs font-semibold">
                        <BadgeCheck className="size-3.5" /> Verified
                      </span>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          void resendVerification();
                          toast.success("Verification email sent");
                        }}
                      >
                        <MailCheck className="size-4" /> Verify
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="mb-1.5 text-xs font-semibold">
                      Preferred city
                    </Label>
                    <Select value={city} onValueChange={(v) => setCity(v ?? city)}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CITIES.map((c) => (
                          <SelectItem key={c.slug} value={c.name}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="budget" className="mb-1.5 text-xs font-semibold">
                      Typical budget
                    </Label>
                    <Input id="budget" placeholder="₹80 L – ₹1.2 Cr" />
                  </div>
                </div>

                <div>
                  <Label htmlFor="bio" className="mb-1.5 text-xs font-semibold">
                    About you
                  </Label>
                  <Textarea
                    id="bio"
                    rows={3}
                    placeholder="Relocating to Bangalore in October, looking for a 3 BHK near the tech corridor."
                  />
                </div>

                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-brand-gradient font-semibold text-white"
                >
                  {saving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  Save changes
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base">Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(
                [
                  ["email", "Email alerts", "Lead notifications and weekly digests"],
                  ["whatsapp", "WhatsApp alerts", "Instant messages for new enquiries"],
                  ["priceDrops", "Price drops", "When a saved property changes price"],
                  ["newMatches", "New matches", "Listings matching your saved searches"],
                ] as const
              ).map(([key, label, hint]) => (
                <div key={key} className="flex items-center justify-between gap-4">
                  <div>
                    <Label htmlFor={key} className="text-sm font-medium">
                      {label}
                    </Label>
                    <p className="text-muted-foreground text-xs">{hint}</p>
                  </div>
                  <Switch
                    id={key}
                    checked={alerts[key]}
                    onCheckedChange={(v) =>
                      setAlerts((a) => ({ ...a, [key]: v }))
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base">Account security</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <SecurityRow
                label="Email verified"
                ok={Boolean(user?.emailVerified)}
              />
              <SecurityRow label="Phone verified" ok={Boolean(user?.phone)} />
              <SecurityRow label="Two-factor auth" ok={false} />

              <Button variant="outline" size="sm" className="w-full">
                Change password
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardContent className="py-5">
              <p className="flex items-center gap-2 text-sm font-bold">
                <ShieldCheck className="text-brand size-4" />
                Get verified
              </p>
              <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                Upload a government ID and one ownership document to earn the
                green verified badge. Verified profiles get roughly 60% more
                enquiry responses.
              </p>
              <Button
                size="sm"
                className="bg-brand-gradient mt-4 w-full font-semibold text-white"
              >
                Start verification
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}

function SecurityRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={
          ok
            ? "bg-success/12 text-success rounded-md px-2 py-0.5 text-xs font-semibold"
            : "bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs font-semibold"
        }
      >
        {ok ? "Enabled" : "Not set"}
      </span>
    </div>
  );
}
