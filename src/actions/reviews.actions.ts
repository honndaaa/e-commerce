"use server";

import { revalidatePath } from "next/cache";
import {
  handleActionError,
  requireActionAccessToken,
} from "@/lib/action-utils";
import { apiFetch } from "@/lib/api";
import {
  createReviewSchema,
  deleteReviewSchema,
  formatZodErrors,
  updateReviewSchema,
} from "@/lib/validations";
import { getReviewById, getReviewOwnerId } from "@/services/reviews";
import type { ActionResult, Review, SingleDataResponse } from "@/types/api";

function revalidateProductReviewPaths(productId?: string): void {
  if (productId) {
    revalidatePath(`/products/${productId}`);
  }
  revalidatePath("/products");
}

export async function createReviewAction(
  _prevState: ActionResult<Review>,
  formData: FormData,
): Promise<ActionResult<Review>> {
  const auth = await requireActionAccessToken(
    "Please sign in to write a product review.",
    { requireUserId: true },
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = createReviewSchema.safeParse({
    productId: formData.get("productId"),
    review: formData.get("review"),
    rating: formData.get("rating"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted review fields.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    const response = await apiFetch<SingleDataResponse<Review>>(
      `/products/${encodeURIComponent(parsed.data.productId)}/reviews`,
      {
        method: "POST",
        token: auth.token,
        cache: "no-store",
        body: JSON.stringify({
          review: parsed.data.review,
          rating: parsed.data.rating,
        }),
      },
    );

    revalidateProductReviewPaths(parsed.data.productId);

    return {
      success: true,
      message: "Your review has been published.",
      data: response?.data,
    };
  } catch (error) {
    return handleActionError<Review>(
      error,
      "Unable to publish your review right now. Please try again.",
    );
  }
}

export async function updateReviewAction(
  _prevState: ActionResult<Review>,
  formData: FormData,
): Promise<ActionResult<Review>> {
  const auth = await requireActionAccessToken(
    "Please sign in to edit your review.",
    { requireUserId: true },
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const rawProductId = formData.get("productId");
  const parsed = updateReviewSchema.safeParse({
    reviewId: formData.get("reviewId"),
    productId:
      typeof rawProductId === "string" && rawProductId.trim()
        ? rawProductId
        : undefined,
    review: formData.get("review"),
    rating: formData.get("rating"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted review fields.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    const existingReview = await getReviewById(parsed.data.reviewId);
    if (!existingReview) {
      return {
        success: false,
        message: "Review not found or may have already been removed.",
      };
    }

    const ownerId = getReviewOwnerId(existingReview);
    if (!ownerId || ownerId !== auth.userId) {
      return {
        success: false,
        message: "You can only edit your own reviews.",
      };
    }

    const response = await apiFetch<SingleDataResponse<Review>>(
      `/reviews/${encodeURIComponent(parsed.data.reviewId)}`,
      {
        method: "PUT",
        token: auth.token,
        cache: "no-store",
        body: JSON.stringify({
          review: parsed.data.review,
          rating: parsed.data.rating,
        }),
      },
    );

    const targetProductId = existingReview.product || parsed.data.productId;
    revalidateProductReviewPaths(targetProductId);

    return {
      success: true,
      message: "Your review has been updated.",
      data: response?.data,
    };
  } catch (error) {
    return handleActionError<Review>(
      error,
      "Unable to update your review right now. Please try again.",
    );
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productId?: string,
): Promise<ActionResult> {
  const auth = await requireActionAccessToken(
    "Please sign in to delete your review.",
    { requireUserId: true },
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = deleteReviewSchema.safeParse({
    reviewId,
    productId: productId?.trim() ? productId : undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid review ID.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    const existingReview = await getReviewById(parsed.data.reviewId);
    if (!existingReview) {
      return {
        success: false,
        message: "Review not found or may have already been deleted.",
      };
    }

    const ownerId = getReviewOwnerId(existingReview);
    if (!ownerId || ownerId !== auth.userId) {
      return {
        success: false,
        message: "You can only delete your own reviews.",
      };
    }

    await apiFetch<unknown>(
      `/reviews/${encodeURIComponent(parsed.data.reviewId)}`,
      {
        method: "DELETE",
        token: auth.token,
        cache: "no-store",
      },
    );

    const targetProductId = existingReview.product || parsed.data.productId;
    revalidateProductReviewPaths(targetProductId);

    return {
      success: true,
      message: "Your review has been deleted.",
    };
  } catch (error) {
    return handleActionError(
      error,
      "Unable to delete your review right now. Please try again.",
    );
  }
}
