const ROUTE_API_ORIGIN = "https://ecommerce.routemisr.com";

export function formatPrice(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `${new Intl.NumberFormat("en-EG", {
    maximumFractionDigits: 0,
  }).format(safeAmount)} EGP`;
}

export function formatRating(rating?: number | null): string {
  const safeRating =
    typeof rating === "number" && Number.isFinite(rating) ? rating : 0;
  return safeRating.toFixed(1);
}

export function calculateDiscountPercentage(
  price: number,
  priceAfterDiscount?: number,
): number | null {
  if (
    typeof priceAfterDiscount !== "number" ||
    !Number.isFinite(priceAfterDiscount) ||
    priceAfterDiscount <= 0 ||
    priceAfterDiscount >= price ||
    price <= 0
  ) {
    return null;
  }

  const percentage = Math.round(((price - priceAfterDiscount) / price) * 100);
  return percentage > 0 ? percentage : null;
}

export function normalizeImageUrl(src?: string | null): string | null {
  if (!src) return null;
  const trimmed = src.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") {
    return null;
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  const candidate = trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;

  if (candidate.startsWith("https://ecommerce.routemisr.com/")) {
    return candidate;
  }

  if (candidate.startsWith("http://ecommerce.routemisr.com/")) {
    return candidate.replace(/^http:\/\//, "https://");
  }

  if (!candidate.startsWith("http://") && !candidate.startsWith("https://")) {
    return `${ROUTE_API_ORIGIN}/${candidate.replace(/^\/+/, "")}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.hostname === "ecommerce.routemisr.com") {
      parsed.protocol = "https:";
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength).trimEnd();
  const lastSpace = slice.lastIndexOf(" ");
  return `${lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice}...`;
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}
