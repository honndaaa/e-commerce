import { cache } from "react";
import { getServerSession } from "next-auth";
import { ApiError, apiFetch } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import type { Order } from "@/types/api";

const fetchOrdersByUserAndToken = cache(
  async (userId: string, token: string): Promise<Order[]> => {
    try {
      // GET /orders/user/:userId returns a raw Array of Order objects instead of { data }.
      const response = await apiFetch<Order[]>(
        `/orders/user/${encodeURIComponent(userId)}`,
        {
          token,
          cache: "no-store",
        },
      );

      const orders = Array.isArray(response) ? response : [];
      return [...orders].sort((a, b) => {
        const timeA = Date.parse(a.createdAt ?? "") || 0;
        const timeB = Date.parse(b.createdAt ?? "") || 0;
        return timeB - timeA;
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return [];
      }
      throw error;
    }
  },
);

export async function getUserOrders(options?: {
  userId?: string;
  token?: string;
}): Promise<Order[]> {
  if (options?.userId && options?.token) {
    return fetchOrdersByUserAndToken(options.userId, options.token);
  }

  const session = await getServerSession(authOptions);
  const userId = options?.userId ?? session?.user?.id;
  const token = options?.token ?? session?.accessToken;

  if (!userId || !token) {
    return [];
  }

  return fetchOrdersByUserAndToken(userId, token);
}
