"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  AMENITIES,
  COMMERCIAL_TYPES,
  FURNISHING_LABELS,
  POSSESSION_LABELS,
  PROPERTY_TYPE_LABELS,
  RESIDENTIAL_TYPES,
} from "@/lib/constants";
import { CITIES, localitiesFor } from "@/lib/data/cities";
import { formatDate, formatPrice } from "@/lib/format";
import { isCloudinaryConfigured, uploadImage } from "@/lib/cloudinary";
import { useListingQuota } from "@/components/providers/listing-quota-provider";
import { useAuth } from "@/components/providers/auth-provider";
import type {
  Furnishing,
  ListingIntent,
  PossessionStatus,
  PropertyType,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Draft {
  intent: ListingIntent;
  propertyType: PropertyType | "";
  title: string;
  description: string;
  city: string;
  locality: string;
  address: string;
  pincode: string;
  price: string;
  maintenance: string;
  deposit: string;
  negotiable: boolean;
  areaSqft: string;
  carpetArea: string;
  bedrooms: string;
  bathrooms: string;
  balconies: string;
  floor: string;
  totalFloors: string;
  furnishing: Furnishing;
  possession: PossessionStatus;
  reraApproved: boolean;
  reraId: string;
  amenities: string[];
  images: string[];
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  postedBy: "owner" | "agent" | "builder";
}

const EMPTY: Draft = {
  intent: "buy",
  propertyType: "",
  title: "",
  description: "",
  city: "",
  locality: "",
  address: "",
  pincode: "",
  price: "",
  maintenance: "",
  deposit: "",
  negotiable: true,
  areaSqft: "",
  carpetArea: "",
  bedrooms: "2",
  bathrooms: "2",
  balconies: "1",
  floor: "",
  totalFloors: "",
  furnishing: "semi-furnished",
  possession: "ready-to-move",
  reraApproved: false,
  reraId: "",
  amenities: [],
  images: [],
  ownerName: "",
  ownerPhone: "",
  ownerEmail: "",
  postedBy: "owner",
};

const STEPS = [
  { id: 0, label: "Basics" },
  { id: 1, label: "Location" },
  { id: 2, label: "Details" },
  { id: 3, label: "Pricing" },
  { id: 4, label: "Photos" },
  { id: 5, label: "Contact" },
];

/**
 * This is a classifieds listing, not a fixed catalogue entry — owners can add
 * as many photos as they have. The cap here exists only to stop a single
 * browser tab from choking on hundreds of simultaneous uploads, not to
 * restrict how many a real listing needs.
 */
const MAX_PHOTOS = 60;

export function AddPropertyForm() {
  const router = useRouter();
  const { user } = useAuth();
  const { ready: quotaReady, canPost, remaining, monthlyLimit, planName, resetsAt, recordListingPosted } =
    useListingQuota();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const types =
    draft.intent === "commercial" ? COMMERCIAL_TYPES : RESIDENTIAL_TYPES;
  const localities = useMemo(() => localitiesFor(draft.city), [draft.city]);
  const isPlot = draft.propertyType === "plot";
  const isCommercial = draft.intent === "commercial";

  const stepValid = (index: number): boolean => {
    switch (index) {
      case 0:
        return Boolean(draft.propertyType && draft.title.trim().length >= 8);
      case 1:
        return Boolean(draft.city && draft.locality && draft.address.trim());
      case 2:
        return Boolean(Number(draft.areaSqft) > 0);
      case 3:
        return Boolean(Number(draft.price) > 0);
      case 4:
        return draft.images.length > 0;
      case 5:
        return Boolean(
          draft.ownerName.trim() && /^[+\d][\d\s-]{9,15}$/.test(draft.ownerPhone),
        );
      default:
        return true;
    }
  };

  const next = () => {
    if (!stepValid(step)) {
      toast.error("Please complete the highlighted fields first");
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;

    const room = MAX_PHOTOS - draft.images.length;
    if (room <= 0) {
      toast.error(`You've reached the ${MAX_PHOTOS}-photo limit for one listing`);
      return;
    }
    const overflow = files.length - room;

    setUploading(true);
    try {
      const uploaded = await Promise.all(
        Array.from(files).slice(0, room).map((f) => uploadImage(f)),
      );
      set("images", [...draft.images, ...uploaded.map((u) => u.url)]);
      toast.success(`${uploaded.length} photo(s) added`, {
        description: isCloudinaryConfigured
          ? overflow > 0
            ? `${overflow} photo(s) skipped — ${MAX_PHOTOS} photo limit reached.`
            : undefined
          : "Cloudinary is not configured, so these previews are local only.",
      });
    } catch {
      toast.error("Upload failed. Please try smaller images.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (!stepValid(5)) {
      toast.error("Add your name and a valid phone number");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, ownerKey: user?.uid }),
      });
      if (!res.ok) throw new Error(await res.text());
      recordListingPosted();
      setDone(true);
    } catch {
      toast.error("Could not submit the listing", {
        description: "Please try again in a moment.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (quotaReady && !canPost && !done) {
    return (
      <Card className="shadow-soft-lg mx-auto max-w-xl">
        <CardContent className="flex flex-col items-center py-14 text-center">
          <span className="bg-gold/18 text-gold-foreground dark:text-gold mb-5 flex size-16 items-center justify-center rounded-2xl">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="size-8"
              aria-hidden="true"
            >
              <path d="M12 8v5" strokeLinecap="round" />
              <circle cx="12" cy="16" r="0.5" fill="currentColor" stroke="none" />
              <path d="M10.3 3.9 2.6 17.2c-.6 1 .1 2.3 1.3 2.3h16.2c1.2 0 1.9-1.3 1.3-2.3L13.7 3.9c-.6-1-2-1-2.6 0Z" />
            </svg>
          </span>
          <h2 className="font-heading text-xl font-extrabold">
            You have used all {monthlyLimit} free listings this month
          </h2>
          <p className="text-muted-foreground mt-3 max-w-sm text-sm leading-relaxed">
            Your {planName} plan resets on {formatDate(resetsAt.toISOString())} — you
            can wait for the free quota, or upgrade now to post immediately
            with a higher monthly limit.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild className="bg-brand-gradient font-semibold text-white">
              <Link href="/dashboard/membership">Upgrade plan</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/listings">View my listings</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (done) {
    return (
      <Card className="shadow-soft-lg mx-auto max-w-xl">
        <CardContent className="flex flex-col items-center py-14 text-center">
          <span className="bg-success/12 text-success mb-5 flex size-16 items-center justify-center rounded-2xl">
            <CheckCircle2 className="size-8" />
          </span>
          <h2 className="font-heading text-xl font-extrabold">
            Listing submitted for review
          </h2>
          <p className="text-muted-foreground mt-3 max-w-sm text-sm leading-relaxed">
            Our team checks ownership documents and photos before a listing goes
            live — usually within 24 hours. You will get a WhatsApp message the
            moment it is approved.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button
              onClick={() => router.push("/dashboard/listings")}
              className="bg-brand-gradient font-semibold text-white"
            >
              Go to my listings
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setDraft(EMPTY);
                setStep(0);
                setDone(false);
              }}
            >
              Post another property
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
      <div className="min-w-0">
        {quotaReady && (
          <p className="text-muted-foreground mb-4 text-xs">
            <span className="text-foreground font-semibold">{remaining}</span> of{" "}
            {monthlyLimit} free listings left this month on your {planName} plan.{" "}
            <Link href="/dashboard/membership" className="text-brand font-semibold hover:underline">
              Manage plan
            </Link>
          </p>
        )}

        {/* Stepper -------------------------------------------------- */}
        <ol className="mb-8 flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => i < step && setStep(i)}
                disabled={i > step}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  i === step
                    ? "bg-brand text-white"
                    : i < step
                      ? "bg-success/12 text-success"
                      : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full text-[0.65rem]",
                    i === step
                      ? "bg-white/25"
                      : i < step
                        ? "bg-success text-white"
                        : "bg-secondary",
                  )}
                >
                  {i < step ? <Check className="size-3" /> : i + 1}
                </span>
                {s.label}
              </button>
              {i < STEPS.length - 1 && (
                <span className="bg-border h-px w-4 shrink-0" />
              )}
            </li>
          ))}
        </ol>

        <Card className="shadow-soft">
          <CardContent className="py-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                {/* Step 0 — basics --------------------------------- */}
                {step === 0 && (
                  <>
                    <StepTitle
                      title="What are you listing?"
                      hint="Pick the transaction type and the kind of property."
                    />

                    <div>
                      <Label className="mb-2 block text-xs font-semibold">
                        Listing for
                      </Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["buy", "rent", "commercial"] as ListingIntent[]).map(
                          (v) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => {
                                set("intent", v);
                                set("propertyType", "");
                              }}
                              className={cn(
                                "rounded-xl border py-2.5 text-sm font-semibold capitalize transition-colors",
                                draft.intent === v
                                  ? "border-brand bg-brand text-white"
                                  : "hover:border-brand/50",
                              )}
                            >
                              {v === "buy" ? "Sell" : v}
                            </button>
                          ),
                        )}
                      </div>
                    </div>

                    <div>
                      <Label className="mb-2 block text-xs font-semibold">
                        Property type <Req />
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {types.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => set("propertyType", t)}
                            className={cn(
                              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                              draft.propertyType === t
                                ? "border-brand bg-brand text-white"
                                : "hover:border-brand/50",
                            )}
                          >
                            {PROPERTY_TYPE_LABELS[t]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="title" className="mb-1.5 text-xs font-semibold">
                        Listing title <Req />
                      </Label>
                      <Input
                        id="title"
                        value={draft.title}
                        onChange={(e) => set("title", e.target.value)}
                        placeholder="3 BHK Apartment in Emerald Crest, Baner"
                      />
                      <p className="text-muted-foreground mt-1.5 text-xs">
                        Include the configuration, the society name and the
                        locality — that is what people search for.
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="desc" className="mb-1.5 text-xs font-semibold">
                        Description
                      </Label>
                      <Textarea
                        id="desc"
                        rows={5}
                        value={draft.description}
                        onChange={(e) => set("description", e.target.value)}
                        placeholder="Describe the layout, natural light, what the society offers and how far the nearest metro or school is."
                      />
                    </div>
                  </>
                )}

                {/* Step 1 — location ------------------------------- */}
                {step === 1 && (
                  <>
                    <StepTitle
                      title="Where is it?"
                      hint="Accurate location gets three times more enquiries."
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label className="mb-1.5 text-xs font-semibold">
                          City <Req />
                        </Label>
                        <Select
                          value={draft.city}
                          onValueChange={(v) => {
                            set("city", v ?? "");
                            set("locality", "");
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select city" />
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
                        <Label className="mb-1.5 text-xs font-semibold">
                          Locality <Req />
                        </Label>
                        <Select
                          value={draft.locality}
                          onValueChange={(v) => set("locality", v ?? "")}
                          disabled={!draft.city}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue
                              placeholder={draft.city ? "Select locality" : "Pick a city first"}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {localities.map((l) => (
                              <SelectItem key={l} value={l}>
                                {l}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="address" className="mb-1.5 text-xs font-semibold">
                        Society / building & street <Req />
                      </Label>
                      <Input
                        id="address"
                        value={draft.address}
                        onChange={(e) => set("address", e.target.value)}
                        placeholder="Emerald Crest, Baner Road"
                      />
                    </div>

                    <div className="sm:w-44">
                      <Label htmlFor="pin" className="mb-1.5 text-xs font-semibold">
                        Pincode
                      </Label>
                      <Input
                        id="pin"
                        inputMode="numeric"
                        maxLength={6}
                        value={draft.pincode}
                        onChange={(e) =>
                          set("pincode", e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="411045"
                      />
                    </div>
                  </>
                )}

                {/* Step 2 — details -------------------------------- */}
                {step === 2 && (
                  <>
                    <StepTitle
                      title="Property details"
                      hint="Buyers filter on these, so be precise."
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <NumField
                        id="area"
                        label="Built-up area (sq.ft)"
                        required
                        value={draft.areaSqft}
                        onChange={(v) => set("areaSqft", v)}
                      />
                      <NumField
                        id="carpet"
                        label="Carpet area (sq.ft)"
                        value={draft.carpetArea}
                        onChange={(v) => set("carpetArea", v)}
                      />
                    </div>

                    {!isPlot && !isCommercial && (
                      <div className="grid gap-4 sm:grid-cols-3">
                        <NumField
                          id="beds"
                          label="Bedrooms"
                          value={draft.bedrooms}
                          onChange={(v) => set("bedrooms", v)}
                        />
                        <NumField
                          id="baths"
                          label="Bathrooms"
                          value={draft.bathrooms}
                          onChange={(v) => set("bathrooms", v)}
                        />
                        <NumField
                          id="balc"
                          label="Balconies"
                          value={draft.balconies}
                          onChange={(v) => set("balconies", v)}
                        />
                      </div>
                    )}

                    {!isPlot && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <NumField
                          id="floor"
                          label="Floor number"
                          value={draft.floor}
                          onChange={(v) => set("floor", v)}
                        />
                        <NumField
                          id="totalFloors"
                          label="Total floors in building"
                          value={draft.totalFloors}
                          onChange={(v) => set("totalFloors", v)}
                        />
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label className="mb-1.5 text-xs font-semibold">
                          Furnishing
                        </Label>
                        <Select
                          value={draft.furnishing}
                          onValueChange={(v) => v && set("furnishing", v as Furnishing)}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(Object.keys(FURNISHING_LABELS) as Furnishing[]).map(
                              (f) => (
                                <SelectItem key={f} value={f}>
                                  {FURNISHING_LABELS[f]}
                                </SelectItem>
                              ),
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="mb-1.5 text-xs font-semibold">
                          Possession status
                        </Label>
                        <Select
                          value={draft.possession}
                          onValueChange={(v) =>
                            v && set("possession", v as PossessionStatus)
                          }
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(Object.keys(POSSESSION_LABELS) as PossessionStatus[]).map(
                              (p) => (
                                <SelectItem key={p} value={p}>
                                  {POSSESSION_LABELS[p]}
                                </SelectItem>
                              ),
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label className="mb-2 block text-xs font-semibold">
                        Amenities
                      </Label>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {AMENITIES.map((a) => (
                          <label
                            key={a}
                            className="flex cursor-pointer items-center gap-2 text-sm"
                          >
                            <Checkbox
                              checked={draft.amenities.includes(a)}
                              onCheckedChange={() =>
                                set(
                                  "amenities",
                                  draft.amenities.includes(a)
                                    ? draft.amenities.filter((x) => x !== a)
                                    : [...draft.amenities, a],
                                )
                              }
                            />
                            <span className="text-muted-foreground">{a}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Step 3 — pricing -------------------------------- */}
                {step === 3 && (
                  <>
                    <StepTitle
                      title="Pricing"
                      hint="Listings priced within 8% of the locality average sell fastest."
                    />

                    <div>
                      <Label htmlFor="price" className="mb-1.5 text-xs font-semibold">
                        {draft.intent === "rent"
                          ? "Monthly rent (₹)"
                          : "Expected price (₹)"}{" "}
                        <Req />
                      </Label>
                      <Input
                        id="price"
                        inputMode="numeric"
                        value={draft.price}
                        onChange={(e) =>
                          set("price", e.target.value.replace(/\D/g, ""))
                        }
                        placeholder={draft.intent === "rent" ? "45000" : "12500000"}
                        className="text-lg font-semibold"
                      />
                      {Number(draft.price) > 0 && (
                        <p className="text-brand mt-1.5 text-sm font-semibold">
                          {formatPrice(Number(draft.price))}
                          {draft.intent === "rent" && " per month"}
                          {draft.areaSqft &&
                            draft.intent !== "rent" &&
                            ` · ₹${Math.round(
                              Number(draft.price) / Number(draft.areaSqft),
                            ).toLocaleString("en-IN")} per sq.ft`}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <NumField
                        id="maint"
                        label="Monthly maintenance (₹)"
                        value={draft.maintenance}
                        onChange={(v) => set("maintenance", v)}
                      />
                      {draft.intent === "rent" && (
                        <NumField
                          id="dep"
                          label="Security deposit (₹)"
                          value={draft.deposit}
                          onChange={(v) => set("deposit", v)}
                        />
                      )}
                    </div>

                    <ToggleRow
                      id="neg"
                      label="Price is negotiable"
                      checked={draft.negotiable}
                      onChange={(v) => set("negotiable", v)}
                    />

                    <ToggleRow
                      id="rera"
                      label="Project is RERA approved"
                      checked={draft.reraApproved}
                      onChange={(v) => set("reraApproved", v)}
                    />

                    {draft.reraApproved && (
                      <div>
                        <Label htmlFor="reraId" className="mb-1.5 text-xs font-semibold">
                          RERA registration number
                        </Label>
                        <Input
                          id="reraId"
                          value={draft.reraId}
                          onChange={(e) => set("reraId", e.target.value)}
                          placeholder="P52100012345"
                        />
                      </div>
                    )}
                  </>
                )}

                {/* Step 4 — photos --------------------------------- */}
                {step === 4 && (
                  <>
                    <StepTitle
                      title="Photos"
                      hint="Listings with six or more photos get roughly twice the enquiries."
                    />

                    <label
                      className={cn(
                        "hover:border-brand/60 hover:bg-brand/4 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors",
                        uploading && "pointer-events-none opacity-60",
                      )}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={(e) => handleFiles(e.target.files)}
                      />
                      {uploading ? (
                        <Loader2 className="text-brand mb-3 size-8 animate-spin" />
                      ) : (
                        <UploadCloud className="text-brand mb-3 size-8" />
                      )}
                      <span className="text-sm font-semibold">
                        {uploading ? "Uploading…" : "Click to upload photos"}
                      </span>
                      <span className="text-muted-foreground mt-1 text-xs">
                        JPG or PNG · add as many as you like (up to {MAX_PHOTOS})
                        {!isCloudinaryConfigured &&
                          " · Cloudinary not configured, previews stay local"}
                      </span>
                    </label>

                    {draft.images.length > 0 && (
                      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                        {draft.images.map((src, i) => (
                          <div
                            key={src + i}
                            className="group relative aspect-4/3 overflow-hidden rounded-xl border"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={src}
                              alt={`Upload ${i + 1}`}
                              className="size-full object-cover"
                            />
                            {i === 0 && (
                              <span className="bg-brand absolute top-1.5 left-1.5 rounded px-1.5 py-0.5 text-[0.6rem] font-bold text-white">
                                COVER
                              </span>
                            )}
                            <button
                              type="button"
                              aria-label={`Remove photo ${i + 1}`}
                              onClick={() =>
                                set(
                                  "images",
                                  draft.images.filter((_, idx) => idx !== i),
                                )
                              }
                              className="bg-destructive absolute top-1.5 right-1.5 rounded-md p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                        ))}
                        {draft.images.length < MAX_PHOTOS && (
                          <label className="hover:border-brand/60 flex aspect-4/3 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed transition-colors">
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="sr-only"
                              onChange={(e) => handleFiles(e.target.files)}
                            />
                            <ImagePlus className="text-muted-foreground size-5" />
                          </label>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* Step 5 — contact -------------------------------- */}
                {step === 5 && (
                  <>
                    <StepTitle
                      title="Who should buyers contact?"
                      hint="Your number is only revealed after a visitor taps 'Show number'."
                    />

                    <div>
                      <Label className="mb-2 block text-xs font-semibold">
                        You are posting as
                      </Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["owner", "agent", "builder"] as const).map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => set("postedBy", v)}
                            className={cn(
                              "rounded-xl border py-2.5 text-sm font-semibold capitalize transition-colors",
                              draft.postedBy === v
                                ? "border-brand bg-brand text-white"
                                : "hover:border-brand/50",
                            )}
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="oname" className="mb-1.5 text-xs font-semibold">
                        Name <Req />
                      </Label>
                      <Input
                        id="oname"
                        value={draft.ownerName}
                        onChange={(e) => set("ownerName", e.target.value)}
                        placeholder="Ankit Verma"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="ophone" className="mb-1.5 text-xs font-semibold">
                          Phone <Req />
                        </Label>
                        <Input
                          id="ophone"
                          type="tel"
                          value={draft.ownerPhone}
                          onChange={(e) => set("ownerPhone", e.target.value)}
                          placeholder="+91 98100 00000"
                        />
                      </div>
                      <div>
                        <Label htmlFor="oemail" className="mb-1.5 text-xs font-semibold">
                          Email
                        </Label>
                        <Input
                          id="oemail"
                          type="email"
                          value={draft.ownerEmail}
                          onChange={(e) => set("ownerEmail", e.target.value)}
                          placeholder="you@example.com"
                        />
                      </div>
                    </div>

                    <p className="text-muted-foreground text-xs leading-relaxed">
                      By submitting you confirm you own this property or are
                      authorised to list it. We verify ownership documents
                      before the listing goes live.
                    </p>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Nav ------------------------------------------------- */}
            <div className="mt-8 flex items-center justify-between border-t pt-5">
              <Button
                variant="ghost"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
              >
                <ArrowLeft className="size-4" /> Back
              </Button>

              {step < STEPS.length - 1 ? (
                <Button
                  onClick={next}
                  className="bg-brand-gradient font-semibold text-white"
                >
                  Continue <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button
                  onClick={submit}
                  disabled={submitting}
                  className="bg-brand-gradient font-semibold text-white"
                >
                  {submitting && <Loader2 className="size-4 animate-spin" />}
                  Submit listing
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live summary -------------------------------------------------- */}
      <aside className="lg:sticky lg:top-24 lg:h-fit">
        <Card className="shadow-soft">
          <CardContent className="py-5">
            <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Listing preview
            </p>

            {draft.images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={draft.images[0]}
                alt=""
                className="mt-3 h-32 w-full rounded-xl object-cover"
              />
            ) : (
              <div className="bg-secondary text-muted-foreground mt-3 flex h-32 items-center justify-center rounded-xl text-xs">
                No photo yet
              </div>
            )}

            <p className="font-heading mt-3 text-lg font-extrabold">
              {draft.price ? formatPrice(Number(draft.price)) : "₹ —"}
              {draft.intent === "rent" && draft.price && (
                <span className="text-muted-foreground text-xs font-medium">
                  /month
                </span>
              )}
            </p>
            <p className="mt-1 line-clamp-2 text-sm font-semibold">
              {draft.title || "Your listing title"}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              {draft.locality || "Locality"}
              {draft.city && `, ${draft.city}`}
            </p>

            <dl className="text-muted-foreground mt-4 space-y-1.5 border-t pt-4 text-xs">
              <SummaryRow label="Type" value={draft.propertyType ? PROPERTY_TYPE_LABELS[draft.propertyType] : "—"} />
              <SummaryRow label="Area" value={draft.areaSqft ? `${draft.areaSqft} sq.ft` : "—"} />
              {!isCommercial && !isPlot && (
                <SummaryRow label="Config" value={`${draft.bedrooms} BHK`} />
              )}
              <SummaryRow label="Photos" value={String(draft.images.length)} />
              <SummaryRow label="Amenities" value={String(draft.amenities.length)} />
            </dl>

            <div className="mt-4 border-t pt-4">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-muted-foreground">Completion</span>
                <span className="font-bold">
                  {Math.round(
                    (STEPS.filter((_, i) => stepValid(i)).length / STEPS.length) *
                      100,
                  )}
                  %
                </span>
              </div>
              <div className="bg-secondary h-2 overflow-hidden rounded-full">
                <div
                  className="bg-brand-gradient h-full transition-all duration-500"
                  style={{
                    width: `${
                      (STEPS.filter((_, i) => stepValid(i)).length / STEPS.length) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

function StepTitle({ title, hint }: { title: string; hint: string }) {
  return (
    <div>
      <h2 className="font-heading text-lg font-bold">{title}</h2>
      <p className="text-muted-foreground mt-1 text-sm">{hint}</p>
    </div>
  );
}

function Req() {
  return <span className="text-destructive">*</span>;
}

function NumField({
  id,
  label,
  value,
  onChange,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 text-xs font-semibold">
        {label} {required && <Req />}
      </Label>
      <Input
        id={id}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
      />
    </div>
  );
}

function ToggleRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="bg-secondary/60 flex items-center justify-between rounded-xl px-4 py-3">
      <Label htmlFor={id} className="cursor-pointer text-sm font-normal">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="text-foreground truncate font-semibold">{value}</dd>
    </div>
  );
}
