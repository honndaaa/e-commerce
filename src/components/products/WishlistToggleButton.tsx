"use client";

import { useOptimistic, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  addToWishlistAction,
  removeFromWishlistAction,
} from "@/actions/wishlist.actions";
import { getLoginRedirectUrl } from "@/lib/client-navigation";

interface WishlistToggleButtonProps {
  productId: string;
  productTitle?: string;
  isWishlisted?: boolean;
  variant?: "icon" | "detail";
  className?: string;
}

export function WishlistToggleButton({
  productId,
  productTitle,
  isWishlisted = false,
  variant = "icon",
  className = "",
}: WishlistToggleButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [optimisticWishlisted, setOptimisticWishlisted] = useOptimistic(
    isWishlisted,
    (_current: boolean, next: boolean) => next,
  );

  const handleToggle = () => {
    if (isPending) return;
    const nextWishlisted = !optimisticWishlisted;

    startTransition(async () => {
      setOptimisticWishlisted(nextWishlisted);

      const result = nextWishlisted
        ? await addToWishlistAction(productId)
        : await removeFromWishlistAction(productId);

      if (result.requiresLogin) {
        toast.info(
          result.message ?? "Please sign in to save items to your wishlist.",
        );
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return;
      }

      if (!result.success) {
        toast.error(
          result.message ?? "Could not update your wishlist. Please try again.",
        );
        return;
      }

      const label = productTitle ? `"${productTitle}"` : "Item";
      toast.success(
        result.message ??
          (nextWishlisted
            ? `${label} added to wishlist.`
            : `${label} removed from wishlist.`),
      );
    });
  };

  if (variant === "detail") {
    return (
      <button
        type="button"
        data-product-id={productId}
        disabled={isPending}
        aria-busy={isPending}
        aria-pressed={optimisticWishlisted}
        aria-label={
          optimisticWishlisted
            ? `Remove ${productTitle ?? "product"} from wishlist`
            : `Add ${productTitle ?? "product"} to wishlist`
        }
        onClick={handleToggle}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-wait ${className}`}
      >
        <svg
          className={`h-5 w-5 transition ${
            optimisticWishlisted
              ? "fill-rose-500 text-rose-500"
              : "fill-none"
          }`}
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
        <span>{optimisticWishlisted ? "Saved" : "Wishlist"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      data-product-id={productId}
      disabled={isPending}
      aria-busy={isPending}
      aria-pressed={optimisticWishlisted}
      aria-label={
        optimisticWishlisted
          ? `Remove ${productTitle ?? "product"} from wishlist`
          : `Add ${productTitle ?? "product"} to wishlist`
      }
      onClick={handleToggle}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/80 bg-white/95 text-slate-600 shadow-xs backdrop-blur-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-wait ${className}`}
    >
      <svg
        className={`h-4 w-4 transition ${
          optimisticWishlisted ? "fill-rose-500 text-rose-500" : "fill-none"
        }`}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    </button>
  );
}
