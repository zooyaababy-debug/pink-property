"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Eye, Loader2, ShieldAlert, X } from "lucide-react";
import { toast } from "sonner";
import { PROPERTIES } from "@/lib/data/properties";
import { PROPERTY_TYPE_LABELS } from "@/lib/constants";
import { formatArea, formatPrice, timeAgo } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AdminHeader } from "@/components/admin/admin-shell";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Property } from "@/lib/types";

export default function AdminPropertiesPage() {
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState<Property[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoaded(true);
      return;
    }
    let cancelled = false;
    void fetch("/api/admin/properties?status=pending")
      .then((r) => r.json())
      .then((json: { properties?: Property[] }) => {
        if (!cancelled) setPending(json.properties ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const decide = async (id: string, status: "approved" | "rejected") => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(await res.text());

      setPending((prev) => prev.filter((p) => p.id !== id));
      toast.success(status === "approved" ? "Listing approved" : "Listing rejected", {
        description:
          status === "approved"
            ? "It is now live in search and on its property page."
            : "The owner will need to fix and resubmit it.",
      });
    } catch {
      toast.error("Could not update this listing", {
        description: "Please try again in a moment.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const usingRealData = isSupabaseConfigured;
  const queue = usingRealData ? pending : PROPERTIES.slice(0, 8);
  const flagged = PROPERTIES.filter((p) => !p.verified).slice(0, 4);
  const approved = PROPERTIES.filter((p) => p.verified).slice(0, 5);

  return (
    <>
      <AdminHeader
        title="Property approval"
        description={
          usingRealData
            ? "Real submissions from Supabase — approve or reject and it updates live immediately."
            : "Review documents and photos before a listing goes live."
        }
      />

      <Tabs defaultValue="queue">
        <TabsList className="mb-5">
          <TabsTrigger value="queue">Pending ({queue.length})</TabsTrigger>
          <TabsTrigger value="flagged">Flagged ({flagged.length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({approved.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="queue" className="space-y-3">
          {!loaded ? (
            <>
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
            </>
          ) : queue.length === 0 ? (
            <Card className="border-dashed shadow-none">
              <CardContent className="text-muted-foreground py-12 text-center text-sm">
                Nothing waiting for review right now.
              </CardContent>
            </Card>
          ) : (
            queue.map((p) => (
              <Card key={p.id} className="shadow-soft">
                <CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
                  <SmartImage
                    src={p.images[0]}
                    alt=""
                    width={200}
                    height={160}
                    sizes="(max-width: 640px) 100vw, 7rem"
                    wrapperClassName="h-28 w-full shrink-0 rounded-xl sm:h-20 sm:w-28"
                    className="size-full"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold">{p.title}</p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {PROPERTY_TYPE_LABELS[p.propertyType]} · {formatArea(p.areaSqft)} ·{" "}
                      {p.locality}, {p.city}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="font-heading text-brand text-sm font-extrabold">
                        {formatPrice(p.price)}
                      </span>
                      <Badge variant="secondary" className="capitalize">
                        by {p.postedBy}
                      </Badge>
                      {p.reraApproved ? (
                        <Badge className="bg-success/12 text-success border-0">
                          RERA on file
                        </Badge>
                      ) : (
                        <Badge className="bg-gold/18 text-gold-foreground dark:text-gold border-0">
                          No RERA
                        </Badge>
                      )}
                      <span className="text-muted-foreground text-xs">
                        submitted {timeAgo(p.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/property/${p.slug}`} target="_blank">
                        <Eye className="size-3.5" /> Preview
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive"
                      disabled={busyId === p.id || !usingRealData}
                      onClick={() => decide(p.id, "rejected")}
                    >
                      {busyId === p.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <X className="size-3.5" />
                      )}
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      className="bg-brand-gradient text-white"
                      disabled={busyId === p.id || !usingRealData}
                      onClick={() => decide(p.id, "approved")}
                    >
                      {busyId === p.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Check className="size-3.5" />
                      )}
                      Approve
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
          {!usingRealData && (
            <p className="text-muted-foreground text-center text-xs">
              This is illustrative demo data — connect Supabase to review real
              submissions and have Approve/Reject take effect.
            </p>
          )}
        </TabsContent>

        <TabsContent value="flagged" className="space-y-3">
          {flagged.map((p) => (
            <Card key={p.id} className="border-destructive/30 shadow-soft">
              <CardContent className="flex items-center gap-4 py-4">
                <span className="bg-destructive/10 text-destructive flex size-10 shrink-0 items-center justify-center rounded-xl">
                  <ShieldAlert className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold">{p.title}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    Ownership document missing · reported by 2 users
                  </p>
                </div>
                <Button size="sm" variant="outline">
                  Investigate
                </Button>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="approved" className="space-y-3">
          {approved.map((p) => (
            <Card key={p.id} className="shadow-soft">
              <CardContent className="flex items-center gap-4 py-4">
                <SmartImage
                  src={p.images[0]}
                  alt=""
                  width={160}
                  height={120}
                  sizes="64px"
                  wrapperClassName="size-16 shrink-0 rounded-xl"
                  className="size-full"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold">{p.title}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    Approved {timeAgo(p.createdAt)} · {p.views} views since
                  </p>
                </div>
                <Badge className="bg-success/12 text-success shrink-0 border-0">
                  Live
                </Badge>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </>
  );
}
