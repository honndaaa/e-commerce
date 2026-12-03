import { cache } from "react";
import { getServerSession } from "next-auth";
import { ApiError, apiFetch } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import type { CartResponse } from "@/types/api";

export function createEmptyCartResponse(): CartResponse {
  return {
    status: "success",
    numOfCartItems: 0,
    cartId: "",
    data: {
      _id: "",
      cartOwner: "",
      products: [],
      createdAt: "",
      updatedAt: "",
      totalCartPrice: 0,
    },
  };
}

const fetchCartByToken = cache(async (token: string): Promise<CartResponse> => {
  try {
    const response = await apiFetch<CartResponse>("/cart", {
      token,
      cache: "no-store",
    });

    const products = Array.isArray(response?.data?.products)
      ? response.data.products
      : [];

    return {
      status: response?.status ?? "success",
      message: response?.message,
      numOfCartItems: response?.numOfCartItems ?? products.length,
      cartId: response?.cartId ?? response?.data?._id ?? "",
      data: response?.data
        ? {
            ...response.data,
            products,
          }
        : createEmptyCartResponse().data,
    };
  } catch (error) {
    // Route API returns 404 when the authenticated user has no active cart.
    if (error instanceof ApiError && error.status === 404) {
      return createEmptyCartResponse();
    }
    throw error;
  }
});

export async function getCart(options?: {
  token?: string;
}): Promise<CartResponse> {
  const token =
    options?.token ?? (await getServerSession(authOptions))?.accessToken;
  if (!token) {
    return createEmptyCartResponse();
  }
  return fetchCartByToken(token);
}

export async function getCartCount(token?: string): Promise<number> {
  try {
    const cart = await getCart(token ? { token } : undefined);
    return cart.numOfCartItems ?? cart.data.products.length;
  } catch {
    return 0;
  }
}
