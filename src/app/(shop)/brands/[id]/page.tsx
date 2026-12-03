import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FilteredProductsGrid } from "@/components/products/FilteredProductsGrid";
import { ProductGridSkeleton } from "@/components/products/Skeletons";
import { SafeImage } from "@/components/ui/SafeImage";
import { getBrandById } from "@/services/brands";

interface BrandDetailsPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}

function parsePage(raw?: string): number {
  const num = Number(raw);
  return Number.isFinite(num) && num >= 1 ? Math.trunc(num) : 1;
}

export async function generateMetadata({
  params,
}: BrandDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const brand = await getBrandById(id);

  if (!brand) {
    return { title: "Brand Not Found" };
  }

  return {
    title: brand.name,
    description: `Explore products from ${brand.name} on FreshCart.`,
  };
}

export default async function BrandDetailsPage({
  params,
  searchParams,
}: BrandDetailsPageProps) {
  const [{ id }, resolvedSearch] = await Promise.all([params, searchParams]);
  const brand = await getBrandById(id);

  if (!brand) {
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
            <Link href="/brands" className="hover:text-emerald-600">
              Brands
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-800">{brand.name}</li>
        </ol>
      </nav>

      <section className="flex flex-col items-start gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
          <SafeImage
            src={brand.image}
            alt={brand.name}
            sizes="144px"
            className="object-contain p-3"
            fallbackText={brand.name}
            fallbackClassName="text-xs font-semibold text-slate-400"
          />
        </div>

        <div className="flex-1">
          <span className="inline-flex rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
            Official Brand
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {brand.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse available products from {brand.name}.
          </p>

          <div className="mt-4">
            <Link
              href={`/products?brand=${brand._id}`}
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
            >
              Filter in Products catalog &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Products */}
      <section aria-labelledby="brand-products-heading" className="space-y-4">
        <h2
          id="brand-products-heading"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          {brand.name} Products
        </h2>

        <Suspense
          key={`${id}-${page}-${sort}`}
          fallback={<ProductGridSkeleton count={8} />}
        >
          <FilteredProductsGrid
            query={{
              brand: id,
              page,
              limit: 12,
              sort: sort || undefined,
            }}
            basePath={`/brands/${id}`}
            paginationParams={sort ? { sort } : {}}
            emptyTitle={`No products from ${brand.name} right now`}
            emptyDescription="Explore other brands or browse all products in our catalog."
            resetHref="/products"
            resetLabel="Browse All Products"
          />
        </Suspense>
      </section>
    </div>
  );
}
