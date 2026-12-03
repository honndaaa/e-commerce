import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductPurchaseControls } from "@/components/products/ProductPurchaseControls";
import { ProductReviewsSection } from "@/components/products/ProductReviewsSection";
import {
  ProductGridSkeleton,
  ProductReviewsSkeleton,
} from "@/components/products/Skeletons";
import {
  calculateDiscountPercentage,
  formatPrice,
  formatRating,
  normalizeImageUrl,
  truncateText,
} from "@/lib/format";
import { getProductById, getProducts } from "@/services/products";
import { getWishlistProductIds } from "@/services/wishlist";

interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  const description = product.description
    ? truncateText(product.description, 160)
    : `Shop ${product.title} at FreshCart.`;
  const ogImage = normalizeImageUrl(product.imageCover);

  return {
    title: product.title,
    description,
    openGraph: {
      title: product.title,
      description,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

async function RelatedProductsSection({
  categoryId,
  currentProductId,
}: {
  categoryId: string;
  currentProductId: string;
}) {
  const [response, wishlistIds] = await Promise.all([
    getProducts({
      category: categoryId,
      limit: 5,
      sort: "-ratingsAverage",
    }),
    getWishlistProductIds(),
  ]);

  const related = response.data
    .filter((item) => item._id !== currentProductId)
    .slice(0, 4);

  if (related.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="related-products-heading"
      className="border-t border-slate-200 pt-10"
    >
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2
            id="related-products-heading"
            className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            Related Products
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            More items from the same category.
          </p>
        </div>
        <Link
          href={`/categories/${categoryId}`}
          className="text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline"
        >
          View category &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {related.map((item) => (
          <ProductCard
            key={item._id}
            product={item}
            isWishlisted={wishlistIds.has(item._id)}
          />
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;
  const [product, wishlistIds] = await Promise.all([
    getProductById(id),
    getWishlistProductIds(),
  ]);

  if (!product) {
    notFound();
  }

  const discountPercentage = calculateDiscountPercentage(
    product.price,
    product.priceAfterDiscount,
  );
  const displayPrice = discountPercentage
    ? (product.priceAfterDiscount ?? product.price)
    : product.price;
  const stockCount = product.quantity ?? 0;
  const isInStock = stockCount > 0;

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-emerald-600">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/products" className="hover:text-emerald-600">
              Products
            </Link>
          </li>
          {product.category?._id && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/categories/${product.category._id}`}
                  className="hover:text-emerald-600"
                >
                  {product.category.name}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li className="min-w-0 max-w-full truncate font-medium text-slate-800 sm:max-w-md">
            {product.title}
          </li>
        </ol>
      </nav>

      {/* Main Details */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <ProductGallery
            title={product.title}
            imageCover={product.imageCover}
            images={product.images}
          />
        </div>

        <div className="flex flex-col lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            {product.category?._id && (
              <Link
                href={`/categories/${product.category._id}`}
                className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
              >
                {product.category.name}
              </Link>
            )}
            {product.brand?._id && (
              <Link
                href={`/brands/${product.brand._id}`}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
              >
                Brand: {product.brand.name}
              </Link>
            )}
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isInStock
                  ? "bg-teal-50 text-teal-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {isInStock ? `In Stock (${stockCount})` : "Out of Stock"}
            </span>
          </div>

          <h1 className="mt-4 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {product.title}
          </h1>

          {/* Rating & Sold Stats */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
            <div className="flex items-center gap-1.5">
              <svg
                className="h-4 w-4 fill-amber-400 text-amber-400"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="font-semibold text-slate-900">
                {formatRating(product.ratingsAverage)}
              </span>
              {typeof product.ratingsQuantity === "number" && (
                <span>({product.ratingsQuantity} reviews)</span>
              )}
            </div>

            {typeof product.sold === "number" && (
              <span className="border-l border-slate-200 pl-4">
                {product.sold} sold
              </span>
            )}
          </div>

          {/* Pricing */}
          <div className="mt-6 flex flex-wrap items-baseline gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <span className="text-3xl font-bold text-slate-900">
              {formatPrice(displayPrice)}
            </span>
            {discountPercentage && (
              <>
                <span className="text-base text-slate-400 line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                  Save {discountPercentage}%
                </span>
              </>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-line break-words text-sm leading-7 text-slate-700 sm:text-base">
                {product.description}
              </p>
            </div>
          )}

          {/* Subcategories */}
          {product.subcategory && product.subcategory.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">
                Subcategories:
              </span>
              {product.subcategory.map((sub) => (
                <Link
                  key={sub._id}
                  href={`/subcategories/${sub._id}`}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 border-t border-slate-200 pt-6">
            <ProductPurchaseControls
              productId={product._id}
              productTitle={product.title}
              stockQuantity={product.quantity}
              isWishlisted={wishlistIds.has(product._id)}
            />
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <Suspense fallback={<ProductReviewsSkeleton />}>
        <ProductReviewsSection
          productId={product._id}
          ratingsAverage={product.ratingsAverage}
          ratingsQuantity={product.ratingsQuantity}
        />
      </Suspense>

      {/* Related Products */}
      {product.category?._id && (
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <RelatedProductsSection
            categoryId={product.category._id}
            currentProductId={product._id}
          />
        </Suspense>
      )}
    </div>
  );
}
