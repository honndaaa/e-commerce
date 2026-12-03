import { cache } from "react";
import { getServerSession } from "next-auth";
import { ApiError, apiFetch } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import type {
  Address,
  AddressesResponse,
  SingleDataResponse,
} from "@/types/api";

const fetchAddressesByToken = cache(async (token: string): Promise<Address[]> => {
  try {
    const response = await apiFetch<AddressesResponse>("/addresses", {
      token,
      cache: "no-store",
    });

    return Array.isArray(response?.data) ? response.data : [];
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return [];
    }
    throw error;
  }
});

export async function getAddresses(options?: {
  token?: string;
}): Promise<Address[]> {
  const token =
    options?.token ?? (await getServerSession(authOptions))?.accessToken;
  if (!token) {
    return [];
  }
  return fetchAddressesByToken(token);
}

const fetchAddressByIdCached = cache(
  async (addressId: string, token: string): Promise<Address | null> => {
    const trimmed = addressId.trim();
    if (!trimmed) return null;

    try {
      const response = await apiFetch<
        SingleDataResponse<Address | Address[]>
      >(`/addresses/${encodeURIComponent(trimmed)}`, {
        token,
        cache: "no-store",
      });

      const payload = response?.data;
      if (Array.isArray(payload)) {
        return payload[0] ?? null;
      }
      return payload?._id ? payload : null;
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

export async function getAddressById(
  addressId: string,
  options?: { token?: string },
): Promise<Address | null> {
  const token =
    options?.token ?? (await getServerSession(authOptions))?.accessToken;
  if (!token) {
    return null;
  }
  return fetchAddressByIdCached(addressId, token);
}
