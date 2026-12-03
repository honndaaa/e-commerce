"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  removeCartItemAction,
  updateCartItemAction,
} from "@/actions/cart.actions";
import { getLoginRedirectUrl } from "@/lib/client-navigation";

interface CartItemControlsProps {
  productId: string;
  productTitle: string;
  count: number;
  maxQuantity?: number;
}

export function CartItemControls({
  productId,
  productTitle,
  count,
  maxQuantity,
}: CartItemControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const maxAllowed =
    typeof maxQuantity === "number"
      ? maxQuantity <= 0
        ? 0
        : Math.min(maxQuantity, 99)
      : 99;

  const handleUpdateCount = (nextCount: number) => {
    if (isPending || nextCount < 1 || nextCount > maxAllowed) return;

    startTransition(async () => {
      const result = await updateCartItemAction(productId, nextCount);

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to update your cart.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return;
      }

      if (!result.success) {
        toast.error(result.message ?? "Could not update item quantity.");
      }
    });
  };

  const handleRemove = () => {
    if (isPending) return;

    startTransition(async () => {
      const result = await removeCartItemAction(productId);

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to update your cart.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return;
      }

      if (!result.success) {
        toast.error(result.message ?? "Could not remove this item.");
        return;
      }

      toast.success(result.message ?? `Removed "${productTitle}" from cart.`);
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => handleUpdateCount(count - 1)}
          disabled={isPending || count <= 1}
          aria-label={`Decrease quantity of ${productTitle}`}
          className="flex h-9 w-9 items-center justify-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          -
        </button>
        <span
          aria-live="polite"
          aria-busy={isPending}
          className={`min-w-[2.5rem] text-center text-sm font-semibold text-slate-900 ${
            isPending ? "opacity-50" : ""
          }`}
        >
          {count}
        </span>
        <button
          type="button"
          onClick={() => handleUpdateCount(count + 1)}
          disabled={isPending || count >= maxAllowed}
          aria-label={`Increase quantity of ${productTitle}`}
          className="flex h-9 w-9 items-center justify-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>

      <button
        type="button"
        onClick={handleRemove}
        disabled={isPending}
        aria-label={`Remove ${productTitle} from cart`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:border-rose-200 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
        <span>{isPending ? "Updating..." : "Remove"}</span>
      </button>
    </div>
  );
}
