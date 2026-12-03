import type { Metadata } from "next";
import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatDateTime, formatPrice } from "@/lib/format";
import { requirePageSession, runProtectedLoad } from "@/lib/server-auth";
import { getUserOrders } from "@/services/orders";

export const metadata: Metadata = {
  title: "My Orders",
  description:
    "View your past orders, payment and delivery statuses, shipping addresses, and purchased items.",
};

interface OrdersPageProps {
  searchParams: Promise<{ payment?: string }>;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const session = await requirePageSession("/orders");

  const [{ payment }, orders] = await Promise.all([
    searchParams,
    runProtectedLoad("/orders", () =>
      getUserOrders({ userId: session.userId, token: session.accessToken }),
    ),
  ]);

  const showPaymentSuccess = payment === "success";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {orders.length > 0
              ? `Showing ${orders.length} ${orders.length === 1 ? "order" : "orders"}, sorted from newest to oldest.`
              : "Track your purchases, payment status, and deliveries here."}
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
        >
          Continue Shopping &rarr;
        </Link>
      </div>

      {showPaymentSuccess && (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <svg
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M16.704 5.29a1 1 0 010 1.42l-7.25 7.25a1 1 0 01-1.414 0l-3.25-3.25a1 1 0 011.414-1.42l2.543 2.544 6.543-6.544a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            <div>
              <p className="font-semibold">Payment completed successfully!</p>
              <p className="text-xs text-emerald-800 sm:text-sm">
                Thank you for shopping with FreshCart. Your order details are
                listed below.
              </p>
            </div>
          </div>
          <Link
            href="/orders"
            className="text-xs font-semibold text-emerald-800 underline hover:text-emerald-950"
          >
            Dismiss
          </Link>
        </div>
      )}

      {orders.length === 0 ? (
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
          </div>
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            No orders yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            You have not placed any orders yet. Add items to your cart and
            check out using Cash on Delivery or Stripe.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              Browse Products
            </Link>
            <Link
              href="/cart"
              className="inline-flex rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Cart
            </Link>
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const orderLabel =
              order.id !== undefined
                ? `#${order.id}`
                : `#${order._id.slice(-8).toUpperCase()}`;
            const orderItems = Array.isArray(order.cartItems)
              ? order.cartItems
              : [];
            const totalUnits = orderItems.reduce(
              (sum, item) => sum + (item.count || 0),
              0,
            );
            const hasShippingPrice =
              typeof order.shippingPrice === "number" &&
              order.shippingPrice > 0;
            const hasTaxPrice =
              typeof order.taxPrice === "number" && order.taxPrice > 0;

            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        Order
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        {orderLabel}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        Placed on
                      </p>
                      <p className="text-sm font-medium text-slate-700">
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        Items
                      </p>
                      <p className="text-sm font-medium text-slate-700">
                        {totalUnits} {totalUnits === 1 ? "unit" : "units"}
                      </p>
                    </div>
                  </div>

                  {/* Status & Payment Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        order.paymentMethodType === "card"
                          ? "bg-indigo-50 text-indigo-700"
                          : "bg-slate-200/80 text-slate-700"
                      }`}
                    >
                      {order.paymentMethodType === "card"
                        ? "Online (Card)"
                        : "Cash on Delivery"}
                    </span>

                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        order.isPaid
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {order.isPaid ? "Paid" : "Unpaid"}
                    </span>

                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        order.isDelivered
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-sky-50 text-sky-700"
                      }`}
                    >
                      {order.isDelivered ? "Delivered" : "Processing"}
                    </span>
                  </div>
                </div>

                {/* Order Body */}
                <div className="p-5 sm:p-6">
                  {order.shippingAddress && (
                    <div className="mb-5 break-words rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-600 sm:text-sm">
                      <span className="font-semibold text-slate-800">
                        Shipping to:{" "}
                      </span>
                      <span>
                        {order.shippingAddress.details},{" "}
                        {order.shippingAddress.city} &bull;{" "}
                        {order.shippingAddress.phone}
                      </span>
                    </div>
                  )}

                  {orderItems.length > 0 ? (
                    <ul className="divide-y divide-slate-100">
                      {orderItems.map((item) => {
                        const product =
                          item.product && typeof item.product === "object"
                            ? item.product
                            : null;
                        const title = product?.title ?? "Product item";
                        const unitPrice = Number.isFinite(item.price)
                          ? item.price
                          : 0;
                        const lineTotal = unitPrice * (item.count || 0);

                        return (
                          <li
                            key={item._id}
                            className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex min-w-0 items-center gap-3.5">
                              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                                <SafeImage
                                  src={product?.imageCover}
                                  alt={title}
                                  sizes="64px"
                                  className="object-contain p-1.5"
                                  fallbackText="No img"
                                  fallbackClassName="text-[10px] text-slate-400"
                                />
                              </div>
                              <div className="min-w-0">
                                {product?._id ? (
                                  <Link
                                    href={`/products/${product._id}`}
                                    className="line-clamp-2 text-sm font-semibold text-slate-900 transition hover:text-emerald-700"
                                  >
                                    {title}
                                  </Link>
                                ) : (
                                  <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                                    {title}
                                  </p>
                                )}
                                <p className="mt-1 text-xs text-slate-500">
                                  Qty: {item.count} &times;{" "}
                                  {formatPrice(item.price)}
                                </p>
                              </div>
                            </div>

                            <p className="shrink-0 text-sm font-bold text-slate-900 sm:text-right">
                              {formatPrice(lineTotal)}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Item details are unavailable for this order.
                    </p>
                  )}
                </div>

                {/* Order Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/40 px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    {hasShippingPrice && (
                      <span>
                        Shipping: {formatPrice(order.shippingPrice ?? 0)}
                      </span>
                    )}
                    {hasTaxPrice && (
                      <span>Tax: {formatPrice(order.taxPrice ?? 0)}</span>
                    )}
                    {order.isPaid && order.paidAt && (
                      <span>Paid on {formatDateTime(order.paidAt)}</span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-medium text-slate-600">
                      Order Total:
                    </span>
                    <span className="text-lg font-bold text-emerald-700">
                      {formatPrice(order.totalOrderPrice)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
