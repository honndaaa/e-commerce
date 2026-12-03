import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Item Not Found",
};

export default function ShopNotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
        404 Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        Catalog item not found
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        The product, category, or brand you requested does not exist or may have
        been removed.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/products"
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Browse All Products
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
}
