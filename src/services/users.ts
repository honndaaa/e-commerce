import { cache } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type { SingleDataResponse, UserProfile } from "@/types/api";

interface RawUserRecord extends UserProfile {
  password?: unknown;
  passwordResetCode?: unknown;
  passwordResetExpires?: unknown;
  resetCodeVerified?: unknown;
  passwordChangedAt?: unknown;
}

// Strip backend credential/reset fields before exposing profile data.
function sanitizeUserProfile(raw: RawUserRecord): UserProfile {
  return {
    _id: raw._id,
    name: raw.name,
    email: raw.email,
    phone: raw.phone,
    role: raw.role,
    active: raw.active,
    addresses: Array.isArray(raw.addresses) ? raw.addresses : undefined,
    wishlist: Array.isArray(raw.wishlist) ? raw.wishlist : undefined,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

const fetchUserByIdCached = cache(
  async (userId: string, token?: string): Promise<UserProfile | null> => {
    const trimmed = userId.trim();
    if (!trimmed) return null;

    try {
      const response = await apiFetch<SingleDataResponse<RawUserRecord>>(
        `/users/${encodeURIComponent(trimmed)}`,
        {
          ...(token ? { token } : { auth: false }),
          cache: "no-store",
        },
      );

      if (!response?.data?._id) {
        return null;
      }

      return sanitizeUserProfile(response.data);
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

export async function getUserById(
  userId: string,
  options?: { token?: string },
): Promise<UserProfile | null> {
  return fetchUserByIdCached(userId, options?.token);
}
