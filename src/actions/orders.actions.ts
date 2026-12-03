"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  handleActionError,
  requireActionAccessToken,
} from "@/lib/action-utils";
import { apiFetch } from "@/lib/api";
import {
  cartIdSchema,
  formatZodErrors,
  shippingAddressSchema,
} from "@/lib/validations";
import { getCart } from "@/services/cart";
import type {
  ActionResult,
  CheckoutSessionResponse,
  Order,
  ShippingAddress,
  StatusDataResponse,
} from "@/types/api";

interface ValidatedOrderRequest {
  token: string;
  cartId: string;
  shippingAddress: ShippingAddress;
}

async function validateOrderRequest(
  cartId: string,
  shippingAddress: ShippingAddress,
  loginMessage: string,
): Promise<ValidatedOrderRequest | { failure: ActionResult }> {
  const auth = await requireActionAccessToken(loginMessage);
  if ("failure" in auth) {
    return { failure: auth.failure };
  }

  const parsedCartId = cartIdSchema.safeParse(cartId);
  if (!parsedCartId.success) {
    return {
      failure: {
        success: false,
        message: "Invalid cart session. Please return to your cart and try again.",
      },
    };
  }

  const parsedAddress = shippingAddressSchema.safeParse(shippingAddress);
  if (!parsedAddress.success) {
    return {
      failure: {
        success: false,
        message: "Please fix the highlighted shipping address fields.",
        errors: formatZodErrors(parsedAddress.error),
      },
    };
  }

  // Verify cartId on the server using the NextAuth session rather than trusting client input.
  try {
    const serverCart = await getCart({ token: auth.token });
    if (!serverCart.cartId || serverCart.data.products.length === 0) {
      return {
        failure: {
          success: false,
          message: "Your cart is empty. Please add items before checking out.",
        },
      };
    }

    if (serverCart.cartId !== parsedCartId.data) {
      return {
        failure: {
          success: false,
          message:
            "Your cart changed since this page loaded. Please refresh and try again.",
        },
      };
    }

    return {
      token: auth.token,
      cartId: serverCart.cartId,
      shippingAddress: parsedAddress.data,
    };
  } catch (error) {
    return {
      failure: handleActionError(
        error,
        "Unable to verify your cart right now. Please try again.",
      ),
    };
  }
}

async function getRequestOrigin(): Promise<string> {
  const headerList = await headers();
  const originHeader = headerList.get("origin");

  if (originHeader) {
    try {
      const parsed = new URL(originHeader);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed origin header and fall back to host headers.
    }
  }

  const forwardedHost = headerList
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host = forwardedHost || headerList.get("host")?.trim();
  const forwardedProto = headerList
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();

  if (host) {
    const protocol =
      forwardedProto === "http" || forwardedProto === "https"
        ? forwardedProto
        : host.startsWith("localhost") || host.startsWith("127.0.0.1")
          ? "http"
          : "https";
    try {
      return new URL(`${protocol}://${host}`).origin;
    } catch {
      // Fall back to NEXTAUTH_URL if host header cannot be parsed.
    }
  }

  const fallbackUrl = process.env.NEXTAUTH_URL?.trim();
  if (fallbackUrl) {
    try {
      return new URL(fallbackUrl).origin;
    } catch {
      // Fall back to localhost in local development.
    }
  }

  return "http://localhost:3000";
}

export async function createCashOrderAction(
  cartId: string,
  shippingAddress: ShippingAddress,
): Promise<ActionResult> {
  const validated = await validateOrderRequest(
    cartId,
    shippingAddress,
    "Please sign in to place your order.",
  );
  if ("failure" in validated) {
    return validated.failure;
  }

  let orderCreated = false;

  try {
    await apiFetch<StatusDataResponse<Order>>(
      `/orders/${encodeURIComponent(validated.cartId)}`,
      {
        method: "POST",
        token: validated.token,
        cache: "no-store",
        body: JSON.stringify({ shippingAddress: validated.shippingAddress }),
      },
    );
    orderCreated = true;
  } catch (error) {
    return handleActionError(
      error,
      "Unable to place your cash order. Please try again.",
    );
  }

  if (orderCreated) {
    revalidatePath("/cart");
    revalidatePath("/checkout");
    revalidatePath("/orders");
    revalidatePath("/", "layout");
    redirect("/orders");
  }

  return {
    success: false,
    message: "Order could not be completed. Please try again.",
  };
}

export async function createCheckoutSessionAction(
  cartId: string,
  shippingAddress: ShippingAddress,
): Promise<ActionResult> {
  const validated = await validateOrderRequest(
    cartId,
    shippingAddress,
    "Please sign in to proceed with online payment.",
  );
  if ("failure" in validated) {
    return validated.failure;
  }

  let checkoutUrl: string | null = null;

  try {
    const origin = await getRequestOrigin();
    const response = await apiFetch<CheckoutSessionResponse>(
      `/orders/checkout-session/${encodeURIComponent(validated.cartId)}?url=${encodeURIComponent(origin)}`,
      {
        method: "POST",
        token: validated.token,
        cache: "no-store",
        body: JSON.stringify({ shippingAddress: validated.shippingAddress }),
      },
    );

    const rawUrl = response?.session?.url;
    if (!rawUrl) {
      return {
        success: false,
        message:
          "Payment session URL was not returned by the server. Please try again.",
      };
    }

    const parsedUrl = new URL(rawUrl);
    if (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") {
      checkoutUrl = parsedUrl.toString();
    } else {
      return {
        success: false,
        message: "Received an invalid payment redirect URL.",
      };
    }
  } catch (error) {
    return handleActionError(
      error,
      "Unable to start Stripe checkout session. Please try again.",
    );
  }

  if (checkoutUrl) {
    redirect(checkoutUrl);
  }

  return {
    success: false,
    message: "Unable to redirect to Stripe checkout. Please try again.",
  };
}
