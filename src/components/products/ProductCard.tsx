import type { ReactNode } from "react";
import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  calculateDiscountPercentage,
  formatPrice,
  formatRating,
} from "@/lib/format";
import type { Product } from "@/types/api";
import { AddToCartButton } from "./AddToCartButton";
import { WishlistToggleButton } from "./WishlistToggleButton";

interface ProductCardProps {
  product: Product;
  isWishlisted?: boolean;
  showWishlistToggle?: boolean;
  extraAction?: ReactNode;
}

export function ProductCard({
  product,
  isWishlisted = false,
  showWishlistToggle = true,
  extraAction,
}: ProductCardProps) {
  const discountPercentage = calculateDiscountPercentage(
    product.price,
    product.priceAfterDiscount,
  );
  const displayPrice = discountPercentage
    ? (product.priceAfterDiscount ?? product.price)
    : product.price;
  const isOutOfStock =
    typeof product.quantity === "number" && product.quantity <= 0;
  const ratingLabel = formatRating(product.ratingsAverage);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-emerald-200 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-50">
        <Link
          href={`/products/${product._id}`}
          aria-label={`View ${product.title}`}
          className="block h-full w-full"
        >
          <SafeImage
            src={product.imageCover}
            alt={product.title}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain p-3 transition duration-300 group-hover:scale-105"
          />
        </Link>

        {discountPercentage && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs">
            -{discountPercentage}%
          </span>
        )}

        {showWishlistToggle && (
          <div className="absolute right-3 top-3 z-10">
            <WishlistToggleButton
              productId={product._id}
              productTitle={product.title}
              isWishlisted={isWishlisted}
            />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          {product.category?._id ? (
            <Link
              href={`/categories/${product.category._id}`}
              className="truncate font-medium text-emerald-700 hover:underline"
            >
              {product.category.name}
            </Link>
          ) : (
            <span className="truncate font-medium text-emerald-700">
              {product.category?.name ?? "Catalog"}
            </span>
          )}

          <div
            className="flex shrink-0 items-center gap-1 text-slate-600"
            aria-label={`Rated ${ratingLabel} out of 5`}
          >
            <svg
              className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="font-medium text-slate-800">{ratingLabel}</span>
            {typeof product.ratingsQuantity === "number" && (
              <span className="text-slate-400">({product.ratingsQuantity})</span>
            )}
          </div>
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900">
          <Link
            href={`/products/${product._id}`}
            className="transition hover:text-emerald-700"
          >
            {product.title}
          </Link>
        </h3>

        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-base font-bold text-slate-900">
              {formatPrice(displayPrice)}
            </span>
            {discountPercentage && (
              <span className="text-xs text-slate-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <div className="mt-3 space-y-2">
            <AddToCartButton
              productId={product._id}
              productTitle={product.title}
              disabled={isOutOfStock}
            />
            {extraAction}
          </div>
        </div>
      </div>
    </article>
  );
}
