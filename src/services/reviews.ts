import { cache } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type {
  PaginatedResponse,
  Review,
  SingleDataResponse,
} from "@/types/api";

export interface GetProductReviewsParams {
  page?: number;
  limit?: number;
}

function createEmptyReviewsResponse(limit = 20): PaginatedResponse<Review> {
  return {
    results: 0,
    metadata: {
      currentPage: 1,
      numberOfPages: 1,
      limit,
    },
    data: [],
  };
}

export function getReviewOwnerId(review: Review): string {
  if (typeof review.user === "string") {
    return review.user;
  }
  return review.user?._id ?? "";
}

export function getReviewAuthorName(review: Review): string {
  if (typeof review.user === "string") {
    return "Verified Customer";
  }
  return review.user?.name?.trim() || "Verified Customer";
}

export async function getProductReviews(
  productId: string,
  params: GetProductReviewsParams = {},
): Promise<PaginatedResponse<Review>> {
  const trimmed = productId.trim();
  const limit =
    typeof params.limit === "number" &&
    Number.isFinite(params.limit) &&
    params.limit > 0
      ? Math.min(Math.trunc(params.limit), 50)
      : 20;

  if (!trimmed) {
    return createEmptyReviewsResponse(limit);
  }

  const search = new URLSearchParams();
  search.set("limit", String(limit));
  if (
    typeof params.page === "number" &&
    Number.isFinite(params.page) &&
    params.page > 0
  ) {
    search.set("page", String(Math.trunc(params.page)));
  }

  try {
    const response = await apiFetch<PaginatedResponse<Review>>(
      `/products/${encodeURIComponent(trimmed)}/reviews?${search.toString()}`,
      {
        auth: false,
        cache: "no-store",
      },
    );

    const reviews = Array.isArray(response?.data) ? response.data : [];
    const sorted = [...reviews].sort((a, b) => {
      const timeA = Date.parse(a.createdAt ?? "") || 0;
      const timeB = Date.parse(b.createdAt ?? "") || 0;
      return timeB - timeA;
    });

    return {
      results: response?.results ?? sorted.length,
      metadata: response?.metadata ?? {
        currentPage: 1,
        numberOfPages: 1,
        limit,
      },
      data: sorted,
    };
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 400)
    ) {
      return createEmptyReviewsResponse(limit);
    }
    throw error;
  }
}

export const getReviewById = cache(
  async (reviewId: string): Promise<Review | null> => {
    const trimmed = reviewId.trim();
    if (!trimmed) return null;

    try {
      const response = await apiFetch<SingleDataResponse<Review>>(
        `/reviews/${encodeURIComponent(trimmed)}`,
        {
          auth: false,
          cache: "no-store",
        },
      );
      return response?.data?._id ? response.data : null;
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
