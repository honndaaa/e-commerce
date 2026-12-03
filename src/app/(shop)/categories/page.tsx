import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryStripSkeleton } from "@/components/products/Skeletons";
import { SafeImage } from "@/components/ui/SafeImage";
import { getCategories, getSubcategories } from "@/services/categories";

export const metadata: Metadata = {
  title: "Categories",
  description: "Explore all product categories available on FreshCart.",
};

async function CategoriesGrid() {
  const response = await getCategories({ limit: 50 });
  const categories = response.data;

  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-sm text-slate-600">
        No categories found at the moment.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {categories.map((category) => (
        <Link
          key={category._id}
          href={`/categories/${category._id}`}
          className="group overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 transition hover:border-emerald-200 hover:shadow-md"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-50">
            <SafeImage
              src={category.image}
              alt={category.name}
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 220px"
              className="object-cover transition duration-300 group-hover:scale-105"
              fallbackText={category.name}
              fallbackClassName="text-xs font-semibold text-slate-400"
            />
          </div>
          <h2 className="mt-3 truncate text-center text-sm font-semibold text-slate-900 transition group-hover:text-emerald-700">
            {category.name}
          </h2>
        </Link>
      ))}
    </div>
  );
}

async function SubcategoriesPreview() {
  const response = await getSubcategories({ page: 1, limit: 24 });
  const subcategories = response.data;

  if (subcategories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center text-sm text-slate-600">
        No subcategories found at the moment.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {subcategories.map((sub) => (
        <Link
          key={sub._id}
          href={`/subcategories/${sub._id}`}
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50/40 hover:text-emerald-700"
        >
          <span className="truncate">{sub.name}</span>
          <span aria-hidden="true" className="text-slate-400">
            &rarr;
          </span>
        </Link>
      ))}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Categories
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select a category to browse its subcategories and matching products.
          </p>
        </div>
        <Link
          href="/subcategories"
          className="text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline"
        >
          Browse all subcategories &rarr;
        </Link>
      </div>

      <Suspense fallback={<CategoryStripSkeleton />}>
        <CategoriesGrid />
      </Suspense>

      <section aria-labelledby="categories-subcategories-heading" className="space-y-4 border-t border-slate-200 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="categories-subcategories-heading"
              className="text-xl font-bold tracking-tight text-slate-900"
            >
              Popular Subcategories
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Jump directly to specialized collections across categories.
            </p>
          </div>
          <Link
            href="/subcategories"
            className="text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline"
          >
            View all subcategories &rarr;
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-12 animate-pulse rounded-xl bg-slate-200"
                />
              ))}
            </div>
          }
        >
          <SubcategoriesPreview />
        </Suspense>
      </section>
    </div>
  );
}
