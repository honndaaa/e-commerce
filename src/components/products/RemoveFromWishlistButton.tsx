"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { removeFromWishlistAction } from "@/actions/wishlist.actions";
import { getLoginRedirectUrl } from "@/lib/client-navigation";

interface RemoveFromWishlistButtonProps {
  productId: string;
  productTitle?: string;
  className?: string;
}

export function RemoveFromWishlistButton({
  productId,
  productTitle,
  className = "",
}: RemoveFromWishlistButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleRemove = () => {
    if (isPending) return;

    startTransition(async () => {
      const result = await removeFromWishlistAction(productId);

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to manage your wishlist.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return;
      }

      if (!result.success) {
        toast.error(
          result.message ?? "Could not remove this item from your wishlist.",
        );
        return;
      }

      toast.success(
        result.message ??
          `${productTitle ? `"${productTitle}"` : "Item"} removed from wishlist.`,
      );
    });
  };

  return (
    <button
      type="button"
      onClick={handleRemove}
      disabled={isPending}
      aria-busy={isPending}
      aria-label={`Remove ${productTitle ?? "product"} from wishlist`}
      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-200 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm ${className}`}
    >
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
          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
        />
      </svg>
      <span>{isPending ? "Removing..." : "Remove"}</span>
    </button>
  );
}
