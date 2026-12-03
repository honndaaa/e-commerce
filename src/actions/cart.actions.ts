"use server";

import {
  handleActionError,
  requireActionAccessToken,
  revalidateCartAndWishlist,
} from "@/lib/action-utils";
import { ApiError, apiFetch } from "@/lib/api";
import {
  addToCartSchema,
  formatZodErrors,
  productMutationSchema,
  updateCartItemSchema,
} from "@/lib/validations";
import type { ActionResult, Cart, CartResponse, Product } from "@/types/api";

interface PostCartProduct {
  count: number;
  _id: string;
  product: Product | string;
  price: number;
}

interface PostCartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId: string;
  data: Omit<Cart, "products"> & {
    products: PostCartProduct[];
  };
}

export interface CartMutationSummary {
  numOfCartItems: number;
  cartId: string;
}

export async function addToCartAction(
  productId: string,
  quantity = 1,
): Promise<ActionResult<CartMutationSummary>> {
  const auth = await requireActionAccessToken(
    "Please sign in to add items to your cart.",
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = addToCartSchema.safeParse({ productId, quantity });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid product request.",
      errors: formatZodErrors(parsed.error),
    };
  }

  const { productId: validProductId, quantity: validQuantity } = parsed.data;

  try {
    const postResponse = await apiFetch<PostCartResponse>("/cart", {
      method: "POST",
      token: auth.token,
      cache: "no-store",
      body: JSON.stringify({ productId: validProductId }),
    });

    if (validQuantity === 1) {
      revalidateCartAndWishlist();
      return {
        success: true,
        message: postResponse.message ?? "Product added to your cart.",
        data: {
          numOfCartItems:
            postResponse.numOfCartItems ??
            postResponse.data?.products?.length ??
            0,
          cartId: postResponse.cartId ?? postResponse.data?._id ?? "",
        },
      };
    }

    // POST /cart adds 1 unit; set total count to preserve existing items + remaining requested units.
    const addedEntry = postResponse.data?.products?.find((item) => {
      const entryProductId =
        typeof item.product === "string" ? item.product : item.product?._id;
      return entryProductId === validProductId;
    });

    const targetCount = Math.min(
      addedEntry ? addedEntry.count + (validQuantity - 1) : validQuantity,
      99,
    );

    try {
      const updated = await apiFetch<CartResponse>(
        `/cart/${encodeURIComponent(validProductId)}`,
        {
          method: "PUT",
          token: auth.token,
          cache: "no-store",
          body: JSON.stringify({ count: targetCount }),
        },
      );

      revalidateCartAndWishlist();
      return {
        success: true,
        message: `Added ${validQuantity} items to your cart.`,
        data: {
          numOfCartItems:
            updated.numOfCartItems ?? updated.data?.products?.length ?? 0,
          cartId: updated.cartId ?? updated.data?._id ?? "",
        },
      };
    } catch (updateError) {
      revalidateCartAndWishlist();
      return handleActionError<CartMutationSummary>(
        updateError,
        "Added 1 item, but could not update to the requested quantity.",
      );
    }
  } catch (error) {
    return handleActionError<CartMutationSummary>(
      error,
      "Unable to add this product to your cart. Please try again.",
    );
  }
}

export async function updateCartItemAction(
  productId: string,
  count: number,
): Promise<ActionResult<CartResponse>> {
  const auth = await requireActionAccessToken(
    "Please sign in to update your cart.",
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = updateCartItemSchema.safeParse({ productId, count });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid quantity.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    const response = await apiFetch<CartResponse>(
      `/cart/${encodeURIComponent(parsed.data.productId)}`,
      {
        method: "PUT",
        token: auth.token,
        cache: "no-store",
        body: JSON.stringify({ count: parsed.data.count }),
      },
    );

    revalidateCartAndWishlist();
    return {
      success: true,
      message: "Cart quantity updated.",
      data: response,
    };
  } catch (error) {
    return handleActionError<CartResponse>(
      error,
      "Unable to update item quantity. Please try again.",
    );
  }
}

export async function removeCartItemAction(
  productId: string,
): Promise<ActionResult<CartResponse>> {
  const auth = await requireActionAccessToken(
    "Please sign in to update your cart.",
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
    const response = await apiFetch<CartResponse>(
      `/cart/${encodeURIComponent(parsed.data.productId)}`,
      {
        method: "DELETE",
        token: auth.token,
        cache: "no-store",
      },
    );

    revalidateCartAndWishlist();
    return {
      success: true,
      message: "Item removed from your cart.",
      data: response,
    };
  } catch (error) {
    return handleActionError<CartResponse>(
      error,
      "Unable to remove this item from your cart.",
    );
  }
}

export async function clearCartAction(): Promise<ActionResult> {
  const auth = await requireActionAccessToken(
    "Please sign in to manage your cart.",
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  try {
    await apiFetch<{ status?: string; message?: string }>("/cart", {
      method: "DELETE",
      token: auth.token,
      cache: "no-store",
    });

    revalidateCartAndWishlist();
    return {
      success: true,
      message: "Your cart has been cleared.",
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      revalidateCartAndWishlist();
      return {
        success: true,
        message: "Your cart has been cleared.",
      };
    }
    return handleActionError(
      error,
      "Unable to clear your cart. Please try again.",
    );
  }
}
