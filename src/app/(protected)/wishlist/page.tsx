import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/products/ProductCard";
import { RemoveFromWishlistButton } from "@/components/products/RemoveFromWishlistButton";
import { requirePageSession, runProtectedLoad } from "@/lib/server-auth";
import { getWishlist } from "@/services/wishlist";

export const metadata: Metadata = {
  title: "Wishlist",
  description:
    "View your saved wishlist products, remove items, or move them into your cart.",
};

export default async function WishlistPage() {
  const session = await requirePageSession("/wishlist");
  const wishlist = await runProtectedLoad("/wishlist", () =>
    getWishlist({ token: session.accessToken }),
  );
  const products = wishlist.data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {products.length > 0
              ? `${products.length} saved ${products.length === 1 ? "item" : "items"} ready to move to your cart.`
              : "Save products you love so you can easily find and buy them later."}
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
        >
          Browse Catalog &rarr;
        </Link>
      </div>

      {products.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <svg
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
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
          </div>
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            Your wishlist is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Tap the heart icon on any product card or product details page to
            save items here.
          </p>
          <div className="mt-6">
            <Link
              href="/products"
              className="inline-flex rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              Explore Products
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              isWishlisted
              showWishlistToggle={false}
              extraAction={
                <RemoveFromWishlistButton
                  productId={product._id}
                  productTitle={product.title}
                />
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
