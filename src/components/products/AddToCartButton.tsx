"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { addToCartAction } from "@/actions/cart.actions";
import { getLoginRedirectUrl } from "@/lib/client-navigation";

interface AddToCartButtonProps {
  productId: string;
  productTitle?: string;
  quantity?: number;
  disabled?: boolean;
  variant?: "card" | "detail";
  className?: string;
}

export function AddToCartButton({
  productId,
  productTitle,
  quantity = 1,
  disabled = false,
  variant = "card",
  className = "",
}: AddToCartButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleAddToCart = () => {
    if (disabled || isPending) return;

    startTransition(async () => {
      const result = await addToCartAction(productId, quantity);

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to add items to your cart.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return;
      }

      if (!result.success) {
        toast.error(
          result.message ?? "Could not add this item to your cart.",
        );
        return;
      }

      const label = productTitle ? `"${productTitle}"` : "Item";
      toast.success(result.message ?? `${label} added to cart.`);
    });
  };

  return (
    <button
      type="button"
      data-product-id={productId}
      disabled={disabled || isPending}
      aria-busy={isPending}
      onClick={handleAddToCart}
      aria-label={
        disabled
          ? `${productTitle ?? "Product"} is out of stock`
          : `Add ${productTitle ?? "product"} to cart`
      }
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 ${
        variant === "detail"
          ? "w-full px-6 py-3 text-sm sm:w-auto sm:flex-1"
          : "w-full px-3.5 py-2 text-xs sm:text-sm"
      } ${className}`}
    >
      {isPending ? (
        <svg
          className="h-4 w-4 shrink-0 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth={4}
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      ) : (
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          />
        </svg>
      )}
      <span>
        {disabled ? "Out of Stock" : isPending ? "Adding..." : "Add to Cart"}
      </span>
    </button>
  );
}
