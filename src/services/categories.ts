import { cache } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type {
  Category,
  PaginatedResponse,
  SingleDataResponse,
  SubCategory,
} from "@/types/api";

export interface PaginationParams {
  page?: number;
  limit?: number;
}

function buildPaginationQuery(params: PaginationParams): string {
  const search = new URLSearchParams();
  if (params.page && params.page > 0) {
    search.set("page", String(Math.trunc(params.page)));
  }
  if (params.limit && params.limit > 0) {
    search.set("limit", String(Math.min(Math.trunc(params.limit), 50)));
  }
  return search.toString() ? `?${search.toString()}` : "";
}

export async function getCategories(
  params: PaginationParams = {},
): Promise<PaginatedResponse<Category>> {
  const response = await apiFetch<PaginatedResponse<Category>>(
    `/categories${buildPaginationQuery(params)}`,
    {
      auth: false,
      next: { revalidate: 300 },
    },
  );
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

export const getCategoryById = cache(
  async (id: string): Promise<Category | null> => {
    const trimmed = id.trim();
    if (!trimmed) return null;

    try {
      const response = await apiFetch<SingleDataResponse<Category>>(
        `/categories/${encodeURIComponent(trimmed)}`,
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
  },
);

export async function getCategorySubcategories(
  categoryId: string,
): Promise<SubCategory[]> {
  const trimmed = categoryId.trim();
  if (!trimmed) return [];

  try {
    const response = await apiFetch<PaginatedResponse<SubCategory>>(
      `/categories/${encodeURIComponent(trimmed)}/subcategories?limit=50`,
      {
        auth: false,
        next: { revalidate: 300 },
      },
    );
    return Array.isArray(response?.data) ? response.data : [];
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 400)
    ) {
      return [];
    }
    throw error;
  }
}

export async function getSubcategories(
  params: PaginationParams = {},
): Promise<PaginatedResponse<SubCategory>> {
  const response = await apiFetch<PaginatedResponse<SubCategory>>(
    `/subcategories${buildPaginationQuery(params)}`,
    {
      auth: false,
      next: { revalidate: 300 },
    },
  );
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

export const getSubcategoryById = cache(
  async (id: string): Promise<SubCategory | null> => {
    const trimmed = id.trim();
    if (!trimmed) return null;

    try {
      const response = await apiFetch<SingleDataResponse<SubCategory>>(
        `/subcategories/${encodeURIComponent(trimmed)}`,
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
  },
);
