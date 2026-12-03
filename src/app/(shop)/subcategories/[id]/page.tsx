import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FilteredProductsGrid } from "@/components/products/FilteredProductsGrid";
import { ProductGridSkeleton } from "@/components/products/Skeletons";
import { getCategoryById, getSubcategoryById } from "@/services/categories";

interface SubcategoryDetailsPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}

function parsePage(raw?: string): number {
  const num = Number(raw);
  return Number.isFinite(num) && num >= 1 ? Math.trunc(num) : 1;
}

export async function generateMetadata({
  params,
}: SubcategoryDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const subcategory = await getSubcategoryById(id);

  if (!subcategory) {
    return { title: "Subcategory Not Found" };
  }

  return {
    title: subcategory.name,
    description: `Browse ${subcategory.name} products on FreshCart.`,
  };
}

export default async function SubcategoryDetailsPage({
  params,
  searchParams,
}: SubcategoryDetailsPageProps) {
  const [{ id }, resolvedSearch] = await Promise.all([params, searchParams]);
  const subcategory = await getSubcategoryById(id);

  if (!subcategory) {
    notFound();
  }

  const parentCategory = subcategory.category
    ? await getCategoryById(subcategory.category)
    : null;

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
          {parentCategory && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/categories/${parentCategory._id}`}
                  className="hover:text-emerald-600"
                >
                  {parentCategory.name}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-800">{subcategory.name}</li>
        </ol>
      </nav>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <span className="inline-flex rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
          Subcategory
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {subcategory.name}
        </h1>
        {parentCategory && (
          <p className="mt-1 text-sm text-slate-600">
            Part of{" "}
            <Link
              href={`/categories/${parentCategory._id}`}
              className="font-semibold text-emerald-700 hover:underline"
            >
              {parentCategory.name}
            </Link>
          </p>
        )}
      </section>

      <Suspense
        key={`${id}-${page}-${sort}`}
        fallback={<ProductGridSkeleton count={8} />}
      >
        <FilteredProductsGrid
          query={{
            subcategory: id,
            category: subcategory.category || undefined,
            page,
            limit: 12,
            sort: sort || undefined,
          }}
          basePath={`/subcategories/${id}`}
          paginationParams={sort ? { sort } : {}}
          emptyTitle={`No products in ${subcategory.name} yet`}
          emptyDescription="Try checking the parent category or browsing all products."
          resetHref={
            parentCategory
              ? `/categories/${parentCategory._id}`
              : "/products"
          }
          resetLabel={
            parentCategory
              ? `Back to ${parentCategory.name}`
              : "Browse All Products"
          }
        />
      </Suspense>
    </div>
  );
}
