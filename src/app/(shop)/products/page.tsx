import type { Metadata } from "next";
import { Suspense } from "react";
import { FilteredProductsGrid } from "@/components/products/FilteredProductsGrid";
import { ProductsFilters } from "@/components/products/ProductsFilters";
import { ProductGridSkeleton } from "@/components/products/Skeletons";
import { getBrands } from "@/services/brands";
import { getCategories } from "@/services/categories";

interface ProductsSearchParams {
  page?: string;
  sort?: string;
  category?: string;
  brand?: string;
  subcategory?: string;
  minPrice?: string;
  maxPrice?: string;
  keyword?: string;
  search?: string;
}

interface ProductsPageProps {
  searchParams: Promise<ProductsSearchParams>;
}

function parsePositiveInt(raw?: string): number | undefined {
  if (!raw) return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 1) return undefined;
  return Math.trunc(num);
}

function parseNonNegativeNumber(raw?: string): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) return undefined;
  return num;
}

export async function generateMetadata({
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const keyword = (params.keyword ?? params.search ?? "").trim();

  if (keyword) {
    return {
      title: `Search: ${keyword}`,
      description: `Browse FreshCart products matching "${keyword}".`,
    };
  }

  return {
    title: "Products",
    description:
      "Browse all products with filters for category, brand, price range, and sorting.",
  };
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;

  const page = parsePositiveInt(params.page) ?? 1;
  const sort = params.sort?.trim() ?? "";
  const category = params.category?.trim() ?? "";
  const brand = params.brand?.trim() ?? "";
  const subcategory = params.subcategory?.trim() ?? "";
  const minPriceRaw = params.minPrice?.trim() ?? "";
  const maxPriceRaw = params.maxPrice?.trim() ?? "";
  const keyword = (params.keyword ?? params.search ?? "").trim();

  const [categoriesResponse, brandsResponse] = await Promise.all([
    getCategories({ limit: 50 }),
    getBrands({ limit: 50 }),
  ]);

  const suspenseKey = JSON.stringify({
    page,
    sort,
    category,
    brand,
    subcategory,
    minPriceRaw,
    maxPriceRaw,
    keyword,
  });

  const paginationQueryParams: Record<string, string | undefined> = {
    ...(keyword ? { keyword } : {}),
    ...(category ? { category } : {}),
    ...(brand ? { brand } : {}),
    ...(subcategory ? { subcategory } : {}),
    ...(sort ? { sort } : {}),
    ...(minPriceRaw ? { minPrice: minPriceRaw } : {}),
    ...(maxPriceRaw ? { maxPrice: maxPriceRaw } : {}),
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          All Products
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Filter by category, brand, price range, or search across our catalog.
        </p>
      </div>

      <ProductsFilters
        categories={categoriesResponse.data}
        brands={brandsResponse.data}
        currentFilters={{
          keyword,
          category,
          brand,
          subcategory,
          sort,
          minPrice: minPriceRaw,
          maxPrice: maxPriceRaw,
        }}
      />

      <Suspense key={suspenseKey} fallback={<ProductGridSkeleton count={12} />}>
        <FilteredProductsGrid
          query={{
            page,
            limit: 12,
            sort: sort || undefined,
            category: category || undefined,
            brand: brand || undefined,
            subcategory: subcategory || undefined,
            priceMin: parseNonNegativeNumber(minPriceRaw),
            priceMax: parseNonNegativeNumber(maxPriceRaw),
            keyword: keyword || undefined,
          }}
          basePath="/products"
          paginationParams={paginationQueryParams}
        />
      </Suspense>
    </div>
  );
}
