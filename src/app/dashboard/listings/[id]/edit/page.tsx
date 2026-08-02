"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ImagePlus, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { isCloudinaryConfigured, uploadImage } from "@/lib/cloudinary";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/components/providers/auth-provider";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Property } from "@/lib/types";

export default function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [negotiable, setNegotiable] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [intent, setIntent] = useState<Property["intent"]>("buy");

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/properties/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("not found");
        return r.json();
      })
      .then((json: { property: Property }) => {
        if (cancelled) return;
        const p = json.property;
        setTitle(p.title);
        setDescription(p.description ?? "");
        setPrice(String(p.price));
        setNegotiable(p.negotiable);
        setImages(p.images ?? []);
        setIntent(p.intent);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        Array.from(files).slice(0, 60 - images.length).map((f) => uploadImage(f)),
      );
      setImages((prev) => [...prev, ...uploaded.map((u) => u.url)]);
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (title.trim().length < 8) {
      toast.error("Title must be at least 8 characters");
      return;
    }
    if (!Number(price)) {
      toast.error("Enter a valid price");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerKey: user?.uid,
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          negotiable,
          images,
        }),
      });
      if (!res.ok) throw new Error(await res.text());

      toast.success("Listing updated", {
        description: "Changes go back through review before they show live again.",
      });
      router.push("/dashboard/listings");
    } catch {
      toast.error("Could not save changes", {
        description: "Please try again in a moment.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <DashboardHeader title="Edit listing" />
        <Skeleton className="h-96 rounded-2xl" />
      </>
    );
  }

  if (notFound) {
    return (
      <>
        <DashboardHeader title="Edit listing" />
        <Card className="border-dashed shadow-none">
          <CardContent className="text-muted-foreground py-16 text-center text-sm">
            This listing could not be found.
            <div className="mt-4">
              <Button asChild variant="outline">
                <Link href="/dashboard/listings">Back to my listings</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <DashboardHeader
        title="Edit listing"
        description="Changes are re-reviewed before the listing goes live again."
        action={
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/listings">
              <ArrowLeft className="size-4" /> Back
            </Link>
          </Button>
        }
      />

      <Card className="shadow-soft">
        <CardContent className="space-y-5 py-6">
          <div>
            <Label htmlFor="title" className="mb-1.5 text-xs font-semibold">
              Title
            </Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div>
            <Label htmlFor="description" className="mb-1.5 text-xs font-semibold">
              Description
            </Label>
            <Textarea
              id="description"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="price" className="mb-1.5 text-xs font-semibold">
                {intent === "rent" ? "Monthly rent (₹)" : "Price (₹)"}
              </Label>
              <Input
                id="price"
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
              />
              {Number(price) > 0 && (
                <p className="text-brand mt-1.5 text-xs font-semibold">
                  {formatPrice(Number(price))}
                  {intent === "rent" && "/month"}
                </p>
              )}
            </div>
            <div className="flex items-end">
              <div className="bg-secondary/60 flex w-full items-center justify-between rounded-xl px-4 py-2.5">
                <Label htmlFor="negotiable" className="cursor-pointer text-sm font-normal">
                  Price negotiable
                </Label>
                <Switch id="negotiable" checked={negotiable} onCheckedChange={setNegotiable} />
              </div>
            </div>
          </div>

          <div>
            <Label className="mb-2 block text-xs font-semibold">
              Photos ({images.length})
            </Label>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((src, i) => (
                <div
                  key={src + i}
                  className="group relative aspect-4/3 overflow-hidden rounded-xl border"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                  {i === 0 && (
                    <span className="bg-brand absolute top-1.5 left-1.5 rounded px-1.5 py-0.5 text-[0.6rem] font-bold text-white">
                      COVER
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove photo ${i + 1}`}
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    className="bg-destructive absolute top-1.5 right-1.5 rounded-md p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}

              <label className="hover:border-brand/60 flex aspect-4/3 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                {uploading ? (
                  <Loader2 className="text-brand size-5 animate-spin" />
                ) : (
                  <ImagePlus className="text-muted-foreground size-5" />
                )}
              </label>
            </div>
            {!isCloudinaryConfigured && (
              <p className="text-muted-foreground mt-2 text-xs">
                Cloudinary is not configured — new uploads stay as local previews only.
              </p>
            )}
          </div>

          <Button
            onClick={save}
            disabled={saving}
            className="bg-brand-gradient font-semibold text-white"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save changes
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
