"use client";

import { useState } from "react";
import { AddToCartButton } from "./AddToCartButton";
import { WishlistToggleButton } from "./WishlistToggleButton";

interface ProductPurchaseControlsProps {
  productId: string;
  productTitle: string;
  stockQuantity?: number;
  isWishlisted?: boolean;
}

export function ProductPurchaseControls({
  productId,
  productTitle,
  stockQuantity,
  isWishlisted = false,
}: ProductPurchaseControlsProps) {
  const maxStock =
    typeof stockQuantity === "number" && stockQuantity > 0
      ? Math.min(stockQuantity, 20)
      : 10;
  const isOutOfStock = typeof stockQuantity === "number" && stockQuantity <= 0;
  const [quantity, setQuantity] = useState(1);

  const decrement = () => setQuantity((prev) => Math.max(1, prev - 1));
  const increment = () => setQuantity((prev) => Math.min(maxStock, prev + 1));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-slate-700">Quantity</span>
        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
          <button
            type="button"
            onClick={decrement}
            disabled={isOutOfStock || quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-9 w-9 items-center justify-center text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            -
          </button>
          <span
            aria-live="polite"
            className="min-w-[2.25rem] text-center text-sm font-semibold text-slate-900"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={increment}
            disabled={isOutOfStock || quantity >= maxStock}
            aria-label="Increase quantity"
            className="flex h-9 w-9 items-center justify-center text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <AddToCartButton
          productId={productId}
          productTitle={productTitle}
          quantity={quantity}
          disabled={isOutOfStock}
          variant="detail"
        />
        <WishlistToggleButton
          productId={productId}
          productTitle={productTitle}
          isWishlisted={isWishlisted}
          variant="detail"
        />
      </div>
    </div>
  );
}
