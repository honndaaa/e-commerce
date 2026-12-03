import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { requirePageSession, runProtectedLoad } from "@/lib/server-auth";
import { getAddresses } from "@/services/addresses";
import { getCart } from "@/services/cart";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Select a delivery address and complete your order with Cash on Delivery or Stripe.",
};

export default async function CheckoutPage() {
  const session = await requirePageSession("/checkout");

  const [cart, savedAddresses] = await runProtectedLoad("/checkout", () =>
    Promise.all([
      getCart({ token: session.accessToken }),
      getAddresses({ token: session.accessToken }),
    ]),
  );

  const items = cart.data.products.filter(
    (item) => item && item.product && typeof item.product === "object",
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Confirm your shipping address and choose your preferred payment
            method.
          </p>
        </div>

        <Link
          href="/cart"
          className="inline-flex rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
        >
          &larr; Back to Cart
        </Link>
      </div>

      {items.length === 0 || !cart.cartId ? (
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
            Add products to your shopping cart before proceeding to checkout.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              Browse Products
            </Link>
            <Link
              href="/orders"
              className="inline-flex rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Past Orders
            </Link>
          </div>
        </section>
      ) : (
        <CheckoutForm
          cartId={cart.cartId}
          items={items}
          totalCartPrice={cart.data.totalCartPrice}
          totalAfterDiscount={cart.data.totalAfterDiscount}
          savedAddresses={savedAddresses}
        />
      )}
    </div>
  );
}
