import { cache } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type {
  PaginatedResponse,
  Product,
  SingleDataResponse,
} from "@/types/api";

export const MAX_PRODUCTS_LIMIT = 50;
export const DEFAULT_PRODUCTS_LIMIT = 12;

export type ProductSortValue =
  | "-ratingsAverage"
  | "-sold"
  | "-createdAt"
  | "price"
  | "-price";

export interface GetProductsParams {
  page?: number;
  limit?: number;
  sort?: string;
  category?: string;
  brand?: string;
  subcategory?: string;
  priceMin?: number;
  priceMax?: number;
  keyword?: string;
}

function clampPage(value?: number): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 1) {
    return 1;
  }
  return Math.trunc(value);
}

function clampLimit(value?: number): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 1) {
    return DEFAULT_PRODUCTS_LIMIT;
  }
  return Math.min(Math.trunc(value), MAX_PRODUCTS_LIMIT);
}

function buildProductsQueryString(
  params: GetProductsParams,
  options: { includeKeyword?: boolean; page: number; limit: number },
): string {
  const search = new URLSearchParams();
  search.set("page", String(options.page));
  search.set("limit", String(options.limit));

  if (params.sort?.trim()) {
    search.set("sort", params.sort.trim());
  }
  if (params.category?.trim()) {
    search.set("category[in]", params.category.trim());
  }
  if (params.brand?.trim()) {
    search.set("brand", params.brand.trim());
  }
  if (params.subcategory?.trim()) {
    search.set("subcategory[in]", params.subcategory.trim());
  }
  if (
    typeof params.priceMin === "number" &&
    Number.isFinite(params.priceMin) &&
    params.priceMin >= 0
  ) {
    search.set("price[gte]", String(params.priceMin));
  }
  if (
    typeof params.priceMax === "number" &&
    Number.isFinite(params.priceMax) &&
    params.priceMax > 0
  ) {
    search.set("price[lte]", String(params.priceMax));
  }
  if (options.includeKeyword && params.keyword?.trim()) {
    search.set("keyword", params.keyword.trim());
  }

  return search.toString();
}

function matchesProductKeyword(product: Product, rawKeyword: string): boolean {
  const tokens = rawKeyword
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) return true;

  const searchable = [
    product.title,
    product.description ?? "",
    product.category?.name ?? "",
    product.brand?.name ?? "",
    ...(product.subcategory?.map((sub) => sub.name) ?? []),
  ]
    .join(" ")
    .toLowerCase();

  return tokens.every((token) => searchable.includes(token));
}

function paginateInMemory(
  items: Product[],
  page: number,
  limit: number,
): PaginatedResponse<Product> {
  const total = items.length;
  const numberOfPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, numberOfPages);
  const start = (safePage - 1) * limit;
  const sliced = items.slice(start, start + limit);

  return {
    results: total,
    metadata: {
      currentPage: safePage,
      numberOfPages,
      limit,
      ...(safePage < numberOfPages ? { nextPage: safePage + 1 } : {}),
      ...(safePage > 1 ? { prevPage: safePage - 1 } : {}),
    },
    data: sliced,
  };
}

function normalizeProductsResponse(
  response: PaginatedResponse<Product> | undefined,
  page: number,
  limit: number,
): PaginatedResponse<Product> {
  const data = Array.isArray(response?.data) ? response.data : [];
  return {
    results: response?.results ?? data.length,
    metadata: {
      currentPage: response?.metadata?.currentPage ?? page,
      numberOfPages: Math.max(1, response?.metadata?.numberOfPages ?? 1),
      limit: response?.metadata?.limit ?? limit,
      nextPage: response?.metadata?.nextPage,
      prevPage: response?.metadata?.prevPage,
    },
    data,
  };
}

export async function getProducts(
  params: GetProductsParams = {},
): Promise<PaginatedResponse<Product>> {
  const page = clampPage(params.page);
  const limit = clampLimit(params.limit);
  const keyword = params.keyword?.trim() ?? "";

  const query = buildProductsQueryString(params, {
    includeKeyword: Boolean(keyword),
    page,
    limit,
  });

  const primaryRaw = await apiFetch<PaginatedResponse<Product>>(
    `/products?${query}`,
    {
      auth: false,
      next: { revalidate: 120 },
    },
  );
  const primaryResponse = normalizeProductsResponse(primaryRaw, page, limit);

  const subId = params.subcategory?.trim() ?? "";
  const subcategoryMatches =
    !subId ||
    (primaryResponse.data.length > 0 &&
      primaryResponse.data.every((product) =>
        product.subcategory?.some((sub) => sub._id === subId),
      ));

  if (
    (!keyword && subcategoryMatches) ||
    (primaryResponse.data.length > 0 && subcategoryMatches)
  ) {
    return primaryResponse;
  }

  // Upstream keyword and subcategory[in] filters can return empty or unfiltered
  // results, so fall back to filtering up to 2 pages (max 100 items) in memory.
  const firstPageQuery = buildProductsQueryString(
    { ...params, subcategory: undefined },
    {
      includeKeyword: false,
      page: 1,
      limit: MAX_PRODUCTS_LIMIT,
    },
  );

  const firstPageRaw = await apiFetch<PaginatedResponse<Product>>(
    `/products?${firstPageQuery}`,
    {
      auth: false,
      next: { revalidate: 120 },
    },
  );
  const firstPage = normalizeProductsResponse(
    firstPageRaw,
    1,
    MAX_PRODUCTS_LIMIT,
  );

  let pool = [...firstPage.data];

  if (firstPage.metadata.numberOfPages > 1) {
    const secondPageQuery = buildProductsQueryString(
      { ...params, subcategory: undefined },
      {
        includeKeyword: false,
        page: 2,
        limit: MAX_PRODUCTS_LIMIT,
      },
    );
    const secondPageRaw = await apiFetch<PaginatedResponse<Product>>(
      `/products?${secondPageQuery}`,
      {
        auth: false,
        next: { revalidate: 120 },
      },
    );
    const secondPage = normalizeProductsResponse(
      secondPageRaw,
      2,
      MAX_PRODUCTS_LIMIT,
    );
    pool = [...pool, ...secondPage.data];
  }

  const filtered = pool.filter((product) => {
    const matchesSub =
      !subId || Boolean(product.subcategory?.some((sub) => sub._id === subId));
    const matchesKey = !keyword || matchesProductKeyword(product, keyword);
    return matchesSub && matchesKey;
  });

  return paginateInMemory(filtered, page, limit);
}

export const getProductById = cache(
  async (id: string): Promise<Product | null> => {
    const trimmed = id.trim();
    if (!trimmed) return null;

    try {
      const response = await apiFetch<SingleDataResponse<Product>>(
        `/products/${encodeURIComponent(trimmed)}`,
        {
          auth: false,
          next: { revalidate: 120 },
        },
      );
      return response?.data ?? null;
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 400)
      ) {
        return null;
      }
      throw error;
    }
  },
);
