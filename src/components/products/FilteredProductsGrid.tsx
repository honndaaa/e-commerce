import Link from "next/link";
import { getProducts, type GetProductsParams } from "@/services/products";
import { getWishlistProductIds } from "@/services/wishlist";
import { Pagination } from "./Pagination";
import { ProductCard } from "./ProductCard";

interface FilteredProductsGridProps {
  query: GetProductsParams;
  basePath: string;
  paginationParams?: Record<string, string | undefined>;
  emptyTitle?: string;
  emptyDescription?: string;
  resetHref?: string;
  resetLabel?: string;
}

export async function FilteredProductsGrid({
  query,
  basePath,
  paginationParams = {},
  emptyTitle = "No products matched your filters",
  emptyDescription = "Try adjusting your search keywords, price range, or selected category.",
  resetHref = "/products",
  resetLabel = "Reset all filters",
}: FilteredProductsGridProps) {
  const [response, wishlistIds] = await Promise.all([
    getProducts(query),
    getWishlistProductIds(),
  ]);
  const products = response.data;
  const currentPage = response.metadata?.currentPage ?? 1;
  const numberOfPages = response.metadata?.numberOfPages ?? 1;

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center">
        <h2 className="text-lg font-semibold text-slate-900">{emptyTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          {emptyDescription}
        </p>
        <Link
          href={resetHref}
          className="mt-5 inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          {resetLabel}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <p>
          Showing{" "}
          <span className="font-semibold text-slate-900">
            {products.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-900">
            {response.results}
          </span>{" "}
          products
        </p>
        {numberOfPages > 1 && (
          <p>
            Page{" "}
            <span className="font-semibold text-slate-900">{currentPage}</span>{" "}
            of{" "}
            <span className="font-semibold text-slate-900">
              {numberOfPages}
            </span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            isWishlisted={wishlistIds.has(product._id)}
          />
        ))}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={numberOfPages}
        basePath={basePath}
        queryParams={paginationParams}
      />
    </div>
  );
}
