import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { ApiError } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import type { ActionResult } from "@/types/api";

export function isUnauthorizedApiError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function getActionErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  return fallback;
}

export function handleActionError<T = undefined>(
  error: unknown,
  fallback: string,
  options?: { treat401AsSessionExpired?: boolean },
): ActionResult<T> {
  if (
    options?.treat401AsSessionExpired !== false &&
    isUnauthorizedApiError(error)
  ) {
    return {
      success: false,
      requiresLogin: true,
      sessionExpired: true,
      message: "Your session has expired. Please sign in again.",
    };
  }

  return {
    success: false,
    message: getActionErrorMessage(error, fallback),
  };
}

export async function requireActionAccessToken(
  loginMessage: string,
  options?: { requireUserId?: boolean },
): Promise<{ token: string; userId: string } | { failure: ActionResult<never> }> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? "";
  const missingAuth =
    !session?.accessToken || (options?.requireUserId && !userId);

  if (missingAuth) {
    const hadStaleSession = Boolean(session);
    return {
      failure: {
        success: false,
        requiresLogin: true,
        ...(hadStaleSession ? { sessionExpired: true } : {}),
        message: hadStaleSession
          ? "Your session has expired. Please sign in again."
          : loginMessage,
      },
    };
  }
  return { token: session.accessToken as string, userId };
}

export function revalidateCartAndWishlist(): void {
  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/wishlist");
  revalidatePath("/", "layout");
}
