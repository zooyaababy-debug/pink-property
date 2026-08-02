"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Eye, Loader2, Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { getPropertiesByIds } from "@/lib/data/properties";
import { LEADS, MY_LISTING_IDS } from "@/lib/data/dashboard";
import { formatNumber, formatPrice, timeAgo } from "@/lib/format";
import { PROPERTY_TYPE_LABELS } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/components/providers/auth-provider";
import {
  DashboardHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-shell";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Property } from "@/lib/types";

export default function MyListingsPage() {
  const { user } = useAuth();
  const [loaded, setLoaded] = useState(false);
  const [mine, setMine] = useState<Property[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoaded(true);
      return;
    }
    let cancelled = false;
    void fetch(`/api/properties/mine?ownerKey=${encodeURIComponent(user?.uid ?? "")}`)
      .then((r) => r.json())
      .then((json: { properties?: Property[] }) => {
        if (!cancelled) setMine(json.properties ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const usingRealData = isSupabaseConfigured;
  const listings = usingRealData ? mine : getPropertiesByIds(MY_LISTING_IDS);

  const removeListing = async (id: string) => {
    if (!window.confirm("Remove this listing? This cannot be undone.")) return;
    setBusyId(id);
    try {
      const res = await fetch(
        `/api/properties/${id}?ownerKey=${encodeURIComponent(user?.uid ?? "")}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error(await res.text());

      setMine((prev) => prev.filter((p) => p.id !== id));
      toast.success("Listing removed");
    } catch {
      toast.error("Could not remove this listing", {
        description: "Please try again in a moment.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const live = listings.filter((p) => p.status === "approved" || !usingRealData);
  const pending = usingRealData ? listings.filter((p) => p.status === "pending") : [];
  const closed = usingRealData ? listings.filter((p) => p.status === "rejected" || p.status === "sold") : [];

  if (!loaded) {
    return (
      <>
        <DashboardHeader
          title="My listings"
          description="Track performance, edit details or pause a listing."
        />
        <Skeleton className="h-64 rounded-2xl" />
      </>
    );
  }

  return (
    <>
      <DashboardHeader
        title="My listings"
        description={
          usingRealData
            ? "Your real listings from Supabase — approval status updates here the moment an admin reviews them."
            : "Track performance, edit details or pause a listing."
        }
        action={
          <Button asChild className="bg-brand-gradient font-semibold text-white">
            <Link href="/add-property">
              <Plus className="size-4" /> Post a property
            </Link>
          </Button>
        }
      />

      <Tabs defaultValue="live">
        <TabsList className="mb-5">
          <TabsTrigger value="live">Live ({live.length})</TabsTrigger>
          <TabsTrigger value="pending">Under review ({pending.length})</TabsTrigger>
          <TabsTrigger value="closed">Closed ({closed.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="space-y-4">
          {live.length === 0 ? (
            <EmptyState
              icon={<Building2 />}
              title="No live listings yet"
              description="Post a property and, once approved, it will show up here with views and lead counts."
              action={
                <Button asChild className="bg-brand-gradient font-semibold text-white">
                  <Link href="/add-property">Post a property</Link>
                </Button>
              }
            />
          ) : (
            live.map((p) => {
              const leadCount = LEADS.filter((l) => l.propertyId === p.id).length;
              return (
                <article
                  key={p.id}
                  className="bg-card shadow-soft flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row"
                >
                  <SmartImage
                    src={p.images[0]}
                    alt=""
                    width={260}
                    height={200}
                    sizes="(max-width: 640px) 100vw, 12rem"
                    wrapperClassName="h-40 w-full shrink-0 rounded-xl sm:h-28 sm:w-40"
                    className="size-full"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/property/${p.slug}`}
                          className="hover:text-brand line-clamp-1 text-sm font-semibold"
                        >
                          {p.title}
                        </Link>
                        <p className="text-muted-foreground mt-0.5 text-xs">
                          {PROPERTY_TYPE_LABELS[p.propertyType]} · {p.locality},{" "}
                          {p.city}
                        </p>
                      </div>
                      <Badge className="bg-success/12 text-success shrink-0 border-0">
                        Live
                      </Badge>
                    </div>

                    <p className="font-heading text-brand mt-2 text-base font-extrabold">
                      {formatPrice(p.price)}
                      {p.intent === "rent" && (
                        <span className="text-muted-foreground text-xs font-medium">
                          /month
                        </span>
                      )}
                    </p>

                    <div className="text-muted-foreground mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                      <span className="flex items-center gap-1.5">
                        <Eye className="size-3.5" /> {formatNumber(p.views)} views
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="size-3.5" /> {leadCount} leads
                      </span>
                      <span>Posted {timeAgo(p.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2 self-start sm:flex-col">
                    {usingRealData ? (
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/listings/${p.id}/edit`}>
                          <Pencil className="size-3.5" /> Edit
                        </Link>
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" disabled>
                        <Pencil className="size-3.5" /> Edit
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      disabled={busyId === p.id || !usingRealData}
                      onClick={() => removeListing(p.id)}
                    >
                      {busyId === p.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                      Remove
                    </Button>
                  </div>
                </article>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {pending.length === 0 ? (
            <EmptyState
              icon={<Building2 />}
              title="Nothing under review"
              description="Listings you submit appear here while our team checks the ownership documents. That usually takes under 24 hours."
            />
          ) : (
            pending.map((p) => (
              <article
                key={p.id}
                className="bg-card shadow-soft flex items-center gap-4 rounded-2xl border p-4"
              >
                <SmartImage
                  src={p.images[0]}
                  alt=""
                  width={200}
                  height={160}
                  sizes="88px"
                  wrapperClassName="size-[5.5rem] shrink-0 rounded-xl"
                  className="size-full"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold">{p.title}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {p.locality}, {p.city}
                  </p>
                  <Badge variant="secondary" className="mt-2">
                    Awaiting document check
                  </Badge>
                </div>
              </article>
            ))
          )}
        </TabsContent>

        <TabsContent value="closed" className="space-y-4">
          {closed.length === 0 ? (
            <EmptyState
              icon={<Building2 />}
              title="No closed listings yet"
              description="Once a property is sold or rented out, mark it closed here to stop receiving enquiries while keeping the performance record."
            />
          ) : (
            closed.map((p) => (
              <article
                key={p.id}
                className="bg-card shadow-soft flex items-center gap-4 rounded-2xl border p-4 opacity-70"
              >
                <SmartImage
                  src={p.images[0]}
                  alt=""
                  width={200}
                  height={160}
                  sizes="88px"
                  wrapperClassName="size-[5.5rem] shrink-0 rounded-xl"
                  className="size-full"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold">{p.title}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {p.locality}, {p.city}
                  </p>
                  <Badge variant="secondary" className="mt-2 capitalize">
                    {p.status}
                  </Badge>
                </div>
              </article>
            ))
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}
