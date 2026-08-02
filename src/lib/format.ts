/** Indian-market number, currency and date formatting helpers. */

const CRORE = 10_000_000;
const LAKH = 100_000;

/** ₹1,25,00,000 -> "₹1.25 Cr" ; ₹45,000 -> "₹45 K" */
export function formatPrice(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "Price on request";
  if (value >= CRORE) return `₹${trim(value / CRORE)} Cr`;
  if (value >= LAKH) return `₹${trim(value / LAKH)} L`;
  if (value >= 1_000) return `₹${trim(value / 1_000)} K`;
  return `₹${Math.round(value)}`;
}

/** Full Indian grouping: 12500000 -> "₹1,25,00,000" */
export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    value,
  );
}

export function formatArea(sqft: number): string {
  return `${formatNumber(sqft)} sq.ft`;
}

export function formatRange(min: number, max: number): string {
  if (min === max) return formatPrice(min);
  return `${formatPrice(min)} – ${formatPrice(max)}`;
}

export function formatCompact(value: number): string {
  if (value >= CRORE) return `${trim(value / CRORE)}Cr`;
  if (value >= LAKH) return `${trim(value / LAKH)}L`;
  if (value >= 1_000) return `${trim(value / 1_000)}K`;
  return String(value);
}

/** "3 BHK" / "Studio" / "Plot" depending on the config. */
export function bhkLabel(bedrooms: number, propertyType: string): string {
  if (propertyType === "plot") return "Plot";
  if (propertyType === "studio" || bedrooms === 0) return "Studio";
  return `${bedrooms} BHK`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days < 1) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years > 1 ? "s" : ""} ago`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function titleCase(input: string): string {
  return input
    .split(/[\s-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function trim(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return String(rounded);
}
