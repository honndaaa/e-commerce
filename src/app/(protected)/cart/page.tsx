import type { Metadata } from "next";
import Link from "next/link";
import { CartItemControls } from "@/components/cart/CartItemControls";
import { ClearCartButton } from "@/components/cart/ClearCartButton";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatPrice } from "@/lib/format";
import { requirePageSession, runProtectedLoad } from "@/lib/server-auth";
import { getCart } from "@/services/cart";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review items in your shopping cart, adjust quantities, or proceed to checkout.",
};

export default async function CartPage() {
  const session = await requirePageSession("/cart");
  const cart = await runProtectedLoad("/cart", () =>
    getCart({ token: session.accessToken }),
  );
  const items = cart.data.products.filter(
    (item) => item && item.product && typeof item.product === "object",
  );

  const totalUnits = items.reduce((sum, item) => sum + item.count, 0);
  const hasDiscount =
    typeof cart.data.totalAfterDiscount === "number" &&
    cart.data.totalAfterDiscount > 0 &&
    cart.data.totalAfterDiscount < cart.data.totalCartPrice;
  const finalTotal = hasDiscount
    ? (cart.data.totalAfterDiscount ?? cart.data.totalCartPrice)
    : cart.data.totalCartPrice;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {items.length > 0
              ? `${items.length} ${items.length === 1 ? "product" : "products"} (${totalUnits} ${totalUnits === 1 ? "unit" : "units"}) in your cart.`
              : "Review and manage items you want to purchase."}
          </p>
        </div>

        {items.length > 0 && <ClearCartButton itemCount={items.length} />}
      </div>

      {items.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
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
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
          </div>
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            Your cart is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Looks like you have not added anything to your cart yet. Browse our
            catalog to discover great products.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              Browse Products
            </Link>
            <Link
              href="/wishlist"
              className="inline-flex rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Wishlist
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Cart Items */}
          <section
            aria-label="Cart items"
            className="space-y-4 lg:col-span-8"
          >
            {items.map((item) => {
              const product = item.product;
              const unitPrice = Number.isFinite(item.price) ? item.price : 0;
              const lineTotal = unitPrice * (item.count || 0);

              return (
                <article
                  key={item._id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:p-5"
                >
                  <Link
                    href={`/products/${product._id}`}
                    className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 sm:h-28 sm:w-28"
                  >
                    <SafeImage
                      src={product.imageCover}
                      alt={product.title}
                      sizes="(max-width: 640px) 100vw, 112px"
                      className="object-contain p-2"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          {product.category?.name && (
                            <span className="font-medium text-emerald-700">
                              {product.category.name}
                            </span>
                          )}
                          {product.brand?.name && (
                            <>
                              <span aria-hidden="true">&bull;</span>
                              <span>{product.brand.name}</span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-1 line-clamp-2 text-base font-semibold text-slate-900">
                          <Link
                            href={`/products/${product._id}`}
                            className="transition hover:text-emerald-700"
                          >
                            {product.title}
                          </Link>
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                          Unit price:{" "}
                          <span className="font-medium text-slate-700">
                            {formatPrice(item.price)}
                          </span>
                        </p>
                      </div>

                      <div className="shrink-0 sm:text-right">
                        <p className="text-base font-bold text-slate-900">
                          {formatPrice(lineTotal)}
                        </p>
                        {item.count > 1 && (
                          <p className="text-xs text-slate-500">
                            {item.count} &times; {formatPrice(item.price)}
                          </p>
                        )}
                      </div>
                    </div>

                    <CartItemControls
                      productId={product._id}
                      productTitle={product.title}
                      count={item.count}
                      maxQuantity={product.quantity}
                    />
                  </div>
                </article>
              );
            })}
          </section>

          {/* Order Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900">
                Order Summary
              </h2>

              <dl className="mt-5 space-y-3 border-b border-slate-100 pb-5 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <dt>
                    Subtotal ({totalUnits}{" "}
                    {totalUnits === 1 ? "unit" : "units"})
                  </dt>
                  <dd className="font-semibold text-slate-900">
                    {formatPrice(cart.data.totalCartPrice)}
                  </dd>
                </div>

                {hasDiscount && (
                  <div className="flex items-center justify-between text-emerald-700">
                    <dt>Discount applied</dt>
                    <dd className="font-semibold">
                      -
                      {formatPrice(
                        cart.data.totalCartPrice - finalTotal,
                      )}
                    </dd>
                  </div>
                )}

                <div className="flex items-center justify-between text-slate-600">
                  <dt>Shipping</dt>
                  <dd className="text-xs font-medium text-slate-500">
                    Calculated at checkout
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-baseline justify-between">
                <span className="text-base font-semibold text-slate-900">
                  Total
                </span>
                <span className="text-2xl font-bold text-emerald-700">
                  {formatPrice(finalTotal)}
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                >
                  Proceed to Checkout
                </Link>
                <Link
                  href="/products"
                  className="flex w-full items-center justify-center rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
