"use server";

import {
  handleActionError,
  requireActionAccessToken,
  revalidateCartAndWishlist,
} from "@/lib/action-utils";
import { apiFetch } from "@/lib/api";
import { formatZodErrors, productMutationSchema } from "@/lib/validations";
import type { ActionResult, WishlistMutationResponse } from "@/types/api";

export async function addToWishlistAction(
  productId: string,
): Promise<ActionResult<WishlistMutationResponse>> {
  const auth = await requireActionAccessToken(
    "Please sign in to save items to your wishlist.",
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = productMutationSchema.safeParse({ productId });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid product ID.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    const response = await apiFetch<WishlistMutationResponse>("/wishlist", {
      method: "POST",
      token: auth.token,
      cache: "no-store",
      body: JSON.stringify({ productId: parsed.data.productId }),
    });

    revalidateCartAndWishlist();
    return {
      success: true,
      message: response.message ?? "Product added to your wishlist.",
      data: response,
    };
  } catch (error) {
    return handleActionError<WishlistMutationResponse>(
      error,
      "Unable to add this product to your wishlist.",
    );
  }
}

export async function removeFromWishlistAction(
  productId: string,
): Promise<ActionResult<WishlistMutationResponse>> {
  const auth = await requireActionAccessToken(
    "Please sign in to manage your wishlist.",
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = productMutationSchema.safeParse({ productId });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid product ID.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    const response = await apiFetch<WishlistMutationResponse>(
      `/wishlist/${encodeURIComponent(parsed.data.productId)}`,
      {
        method: "DELETE",
        token: auth.token,
        cache: "no-store",
      },
    );

    revalidateCartAndWishlist();
    return {
      success: true,
      message: response.message ?? "Product removed from your wishlist.",
      data: response,
    };
  } catch (error) {
    return handleActionError<WishlistMutationResponse>(
      error,
      "Unable to remove this product from your wishlist.",
    );
  }
}
