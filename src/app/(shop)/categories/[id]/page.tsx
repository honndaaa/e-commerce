import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FilteredProductsGrid } from "@/components/products/FilteredProductsGrid";
import { ProductGridSkeleton } from "@/components/products/Skeletons";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  getCategoryById,
  getCategorySubcategories,
} from "@/services/categories";

interface CategoryDetailsPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}

function parsePage(raw?: string): number {
  const num = Number(raw);
  return Number.isFinite(num) && num >= 1 ? Math.trunc(num) : 1;
}

export async function generateMetadata({
  params,
}: CategoryDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const category = await getCategoryById(id);

  if (!category) {
    return { title: "Category Not Found" };
  }

  return {
    title: category.name,
    description: `Browse ${category.name} products and subcategories on FreshCart.`,
  };
}

export default async function CategoryDetailsPage({
  params,
  searchParams,
}: CategoryDetailsPageProps) {
  const [{ id }, resolvedSearch] = await Promise.all([params, searchParams]);
  const [category, subcategories] = await Promise.all([
    getCategoryById(id),
    getCategorySubcategories(id),
  ]);

  if (!category) {
    notFound();
  }

  const page = parsePage(resolvedSearch.page);
  const sort = resolvedSearch.sort?.trim() ?? "";

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-emerald-600">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/categories" className="hover:text-emerald-600">
              Categories
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-800">{category.name}</li>
        </ol>
      </nav>

      <section className="flex flex-col items-start gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 sm:h-28 sm:w-28">
          <SafeImage
            src={category.image}
            alt={category.name}
            sizes="112px"
            className="object-cover"
            fallbackText={category.name}
            fallbackClassName="text-xs font-semibold text-slate-400"
          />
        </div>

        <div className="flex-1">
          <span className="inline-flex rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
            Category
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {category.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Discover top products in {category.name}.
          </p>

          <div className="mt-4">
            <Link
              href={`/products?category=${category._id}`}
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
            >
              Filter in Products catalog &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Subcategories */}
      <section aria-labelledby="category-subcategories-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="category-subcategories-heading"
            className="text-base font-semibold text-slate-900"
          >
            Subcategories ({subcategories.length})
          </h2>
          <Link
            href="/subcategories"
            className="text-xs font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline"
          >
            All subcategories &rarr;
          </Link>
        </div>

        {subcategories.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {subcategories.map((sub) => (
              <Link
                key={sub._id}
                href={`/subcategories/${sub._id}`}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-700"
              >
                {sub.name}
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No subcategories are listed under {category.name} yet.
          </p>
        )}
      </section>

      {/* Products in Category */}
      <section aria-labelledby="category-products-heading" className="space-y-4">
        <h2
          id="category-products-heading"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          {category.name} Products
        </h2>

        <Suspense
          key={`${id}-${page}-${sort}`}
          fallback={<ProductGridSkeleton count={8} />}
        >
          <FilteredProductsGrid
            query={{
              category: id,
              page,
              limit: 12,
              sort: sort || undefined,
            }}
            basePath={`/categories/${id}`}
            paginationParams={sort ? { sort } : {}}
            emptyTitle={`No products in ${category.name} yet`}
            emptyDescription="Explore other categories or browse the full product catalog."
            resetHref="/products"
            resetLabel="Browse All Products"
          />
        </Suspense>
      </section>
    </div>
  );
}
