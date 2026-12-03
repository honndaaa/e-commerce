import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Pagination } from "@/components/products/Pagination";
import { getSubcategories } from "@/services/categories";

export const metadata: Metadata = {
  title: "Subcategories",
  description: "Explore all product subcategories across FreshCart.",
};

interface SubcategoriesPageProps {
  searchParams: Promise<{ page?: string }>;
}

function parsePage(raw?: string): number {
  const num = Number(raw);
  return Number.isFinite(num) && num >= 1 ? Math.trunc(num) : 1;
}

async function SubcategoriesGrid({ page }: { page: number }) {
  const response = await getSubcategories({ page, limit: 40 });
  const subcategories = response.data;

  if (subcategories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-sm text-slate-600">
        No subcategories found.
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {subcategories.map((sub) => (
          <Link
            key={sub._id}
            href={`/subcategories/${sub._id}`}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50/40 hover:text-emerald-700"
          >
            <span className="truncate">{sub.name}</span>
            <span aria-hidden="true" className="text-slate-400">
              &rarr;
            </span>
          </Link>
        ))}
      </div>

      <Pagination
        currentPage={response.metadata?.currentPage ?? page}
        totalPages={response.metadata?.numberOfPages ?? 1}
        basePath="/subcategories"
      />
    </div>
  );
}

export default async function SubcategoriesPage({
  searchParams,
}: SubcategoriesPageProps) {
  const params = await searchParams;
  const page = parsePage(params.page);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Subcategories
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Jump directly into specialized product collections.
          </p>
        </div>
        <Link
          href="/categories"
          className="text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline"
        >
          &larr; Back to Categories
        </Link>
      </div>

      <Suspense
        key={page}
        fallback={
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 12 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 animate-pulse rounded-xl bg-slate-200"
              />
            ))}
          </div>
        }
      >
        <SubcategoriesGrid page={page} />
      </Suspense>
    </div>
  );
}
