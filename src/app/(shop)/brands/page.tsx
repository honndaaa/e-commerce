import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Pagination } from "@/components/products/Pagination";
import { BrandsGridSkeleton } from "@/components/products/Skeletons";
import { SafeImage } from "@/components/ui/SafeImage";
import { getBrands } from "@/services/brands";

export const metadata: Metadata = {
  title: "Brands",
  description: "Explore all official partner brands on FreshCart.",
};

interface BrandsPageProps {
  searchParams: Promise<{ page?: string }>;
}

function parsePage(raw?: string): number {
  const num = Number(raw);
  return Number.isFinite(num) && num >= 1 ? Math.trunc(num) : 1;
}

async function BrandsGrid({ page }: { page: number }) {
  const response = await getBrands({ page, limit: 24 });
  const brands = response.data;

  if (brands.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-sm text-slate-600">
        No brands found at the moment.
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {brands.map((brand) => (
          <Link
            key={brand._id}
            href={`/brands/${brand._id}`}
            className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-200 hover:shadow-md"
          >
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-slate-50">
              <SafeImage
                src={brand.image}
                alt={brand.name}
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 180px"
                className="object-contain p-2 transition duration-300 group-hover:scale-105"
                fallbackText={brand.name}
                fallbackClassName="text-xs font-semibold text-slate-400"
              />
            </div>
            <h2 className="mt-3 w-full truncate text-center text-sm font-semibold text-slate-800 transition group-hover:text-emerald-700">
              {brand.name}
            </h2>
          </Link>
        ))}
      </div>

      <Pagination
        currentPage={response.metadata?.currentPage ?? page}
        totalPages={response.metadata?.numberOfPages ?? 1}
        basePath="/brands"
      />
    </div>
  );
}

export default async function BrandsPage({ searchParams }: BrandsPageProps) {
  const params = await searchParams;
  const page = parsePage(params.page);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Brands
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Shop authentic products from your favorite global and local brands.
        </p>
      </div>

      <Suspense key={page} fallback={<BrandsGridSkeleton count={12} />}>
        <BrandsGrid page={page} />
      </Suspense>
    </div>
  );
}
