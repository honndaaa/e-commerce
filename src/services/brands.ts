import { cache } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type { Brand, PaginatedResponse, SingleDataResponse } from "@/types/api";

export interface BrandPaginationParams {
  page?: number;
  limit?: number;
}

export async function getBrands(
  params: BrandPaginationParams = {},
): Promise<PaginatedResponse<Brand>> {
  const search = new URLSearchParams();
  if (params.page && params.page > 0) {
    search.set("page", String(Math.trunc(params.page)));
  }
  if (params.limit && params.limit > 0) {
    search.set("limit", String(Math.min(Math.trunc(params.limit), 50)));
  }

  const suffix = search.toString() ? `?${search.toString()}` : "";
  const response = await apiFetch<PaginatedResponse<Brand>>(`/brands${suffix}`, {
    auth: false,
    next: { revalidate: 300 },
  });

  const data = Array.isArray(response?.data) ? response.data : [];
  return {
    results: response?.results ?? data.length,
    metadata: response?.metadata ?? {
      currentPage: 1,
      numberOfPages: 1,
      limit: params.limit ?? data.length,
    },
    data,
  };
}

export const getBrandById = cache(async (id: string): Promise<Brand | null> => {
  const trimmed = id.trim();
  if (!trimmed) return null;

  try {
    const response = await apiFetch<SingleDataResponse<Brand>>(
      `/brands/${encodeURIComponent(trimmed)}`,
      {
        auth: false,
        next: { revalidate: 300 },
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
});
