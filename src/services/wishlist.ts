import { cache } from "react";
import { getServerSession } from "next-auth";
import { ApiError, apiFetch } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import type { WishlistResponse } from "@/types/api";

export function createEmptyWishlistResponse(): WishlistResponse {
  return {
    status: "success",
    count: 0,
    data: [],
  };
}

const fetchWishlistByToken = cache(
  async (token: string): Promise<WishlistResponse> => {
    try {
      const response = await apiFetch<WishlistResponse>("/wishlist", {
        token,
        cache: "no-store",
      });

      const items = Array.isArray(response?.data) ? response.data : [];

      return {
        status: response?.status ?? "success",
        count: response?.count ?? items.length,
        message: response?.message,
        data: items,
      };
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return createEmptyWishlistResponse();
      }
      throw error;
    }
  },
);

export async function getWishlist(options?: {
  token?: string;
}): Promise<WishlistResponse> {
  const token =
    options?.token ?? (await getServerSession(authOptions))?.accessToken;
  if (!token) {
    return createEmptyWishlistResponse();
  }
  return fetchWishlistByToken(token);
}

export async function getWishlistCount(token?: string): Promise<number> {
  try {
    const wishlist = await getWishlist(token ? { token } : undefined);
    return wishlist.count ?? wishlist.data.length;
  } catch {
    return 0;
  }
}

export async function getWishlistProductIds(
  token?: string,
): Promise<Set<string>> {
  try {
    const wishlist = await getWishlist(token ? { token } : undefined);
    return new Set(
      wishlist.data
        .map((product) => product._id)
        .filter((id): id is string => Boolean(id)),
    );
  } catch {
    return new Set<string>();
  }
}
