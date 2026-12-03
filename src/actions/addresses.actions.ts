"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  handleActionError,
  requireActionAccessToken,
} from "@/lib/action-utils";
import { apiFetch } from "@/lib/api";
import {
  addAddressSchema,
  addressIdSchema,
  formatZodErrors,
} from "@/lib/validations";
import type { ActionResult, Address, AddressesResponse } from "@/types/api";

const deleteAddressSchema = z.object({
  addressId: addressIdSchema,
});

export async function addAddressAction(
  _prevState: ActionResult<Address[]>,
  formData: FormData,
): Promise<ActionResult<Address[]>> {
  const auth = await requireActionAccessToken(
    "Please sign in to save a delivery address.",
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = addAddressSchema.safeParse({
    name: formData.get("name"),
    details: formData.get("details"),
    phone: formData.get("phone"),
    city: formData.get("city"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted address fields.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    const response = await apiFetch<AddressesResponse>("/addresses", {
      method: "POST",
      token: auth.token,
      cache: "no-store",
      body: JSON.stringify(parsed.data),
    });

    revalidatePath("/checkout");
    revalidatePath("/profile");

    return {
      success: true,
      message: response.message ?? "Address saved successfully.",
      data: Array.isArray(response.data) ? response.data : [],
    };
  } catch (error) {
    return handleActionError<Address[]>(
      error,
      "Unable to save this address. Please try again.",
    );
  }
}

export async function deleteAddressAction(
  addressId: string,
): Promise<ActionResult<Address[]>> {
  const auth = await requireActionAccessToken(
    "Please sign in to manage your saved addresses.",
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = deleteAddressSchema.safeParse({ addressId });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid address ID.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    const response = await apiFetch<AddressesResponse>(
      `/addresses/${encodeURIComponent(parsed.data.addressId)}`,
      {
        method: "DELETE",
        token: auth.token,
        cache: "no-store",
      },
    );

    revalidatePath("/checkout");
    revalidatePath("/profile");

    return {
      success: true,
      message: response.message ?? "Address removed.",
      data: Array.isArray(response.data) ? response.data : [],
    };
  } catch (error) {
    return handleActionError<Address[]>(
      error,
      "Unable to remove this address. Please try again.",
    );
  }
}
