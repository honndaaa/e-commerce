"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { clearCartAction } from "@/actions/cart.actions";
import { getLoginRedirectUrl } from "@/lib/client-navigation";

interface ClearCartButtonProps {
  itemCount: number;
}

export function ClearCartButton({ itemCount }: ClearCartButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!confirmOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        setConfirmOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmOpen, isPending]);

  const handleConfirmClear = () => {
    if (isPending) return;

    startTransition(async () => {
      const result = await clearCartAction();

      if (result.requiresLogin) {
        setConfirmOpen(false);
        toast.info(result.message ?? "Please sign in to manage your cart.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return;
      }

      if (!result.success) {
        toast.error(result.message ?? "Could not clear your cart.");
        return;
      }

      setConfirmOpen(false);
      toast.success(result.message ?? "Your cart has been cleared.");
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
      >
        <svg
          className="h-4 w-4"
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
        <span>Clear Cart</span>
      </button>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!isPending) setConfirmOpen(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-cart-dialog-title"
            aria-describedby="clear-cart-dialog-desc"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <h2
              id="clear-cart-dialog-title"
              className="text-lg font-bold text-slate-900"
            >
              Clear shopping cart?
            </h2>
            <p
              id="clear-cart-dialog-desc"
              className="mt-2 text-sm leading-6 text-slate-600"
            >
              This will remove all {itemCount}{" "}
              {itemCount === 1 ? "item" : "items"} currently in your cart. This
              action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={isPending}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                disabled={isPending}
                aria-busy={isPending}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? "Clearing..." : "Yes, clear cart"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
