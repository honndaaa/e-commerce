"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  createReviewAction,
  deleteReviewAction,
  updateReviewAction,
} from "@/actions/reviews.actions";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getLoginRedirectUrl } from "@/lib/client-navigation";
import {
  createReviewSchema,
  formatZodErrors,
  updateReviewSchema,
} from "@/lib/validations";
import type { ActionResult, Review } from "@/types/api";

const INITIAL_REVIEW_STATE: ActionResult<Review> = {
  success: false,
};

interface ReviewFormFieldsProps {
  idPrefix: string;
  rating: number;
  onRatingChange: (value: number) => void;
  reviewText: string;
  onReviewTextChange: (value: string) => void;
  ratingError?: string;
  reviewError?: string;
}

function ReviewFormFields({
  idPrefix,
  rating,
  onRatingChange,
  reviewText,
  onReviewTextChange,
  ratingError,
  reviewError,
}: ReviewFormFieldsProps) {
  const ratingErrorId = `${idPrefix}-rating-error`;
  const reviewErrorId = `${idPrefix}-text-error`;

  return (
    <div className="space-y-4">
      <div>
        <span className="block text-sm font-medium text-slate-700">
          Your rating
        </span>
        <input type="hidden" name="rating" value={rating} />
        <div
          role="radiogroup"
          aria-label="Star rating"
          aria-describedby={ratingError ? ratingErrorId : undefined}
          className="mt-1.5 flex items-center gap-1.5"
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const selected = star <= rating;
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={rating === star}
                aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                onClick={() => onRatingChange(star)}
                className="rounded-md p-1 transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <svg
                  className={`h-6 w-6 transition ${
                    selected
                      ? "fill-amber-400 text-amber-400"
                      : "fill-slate-200 text-slate-300 hover:fill-amber-200"
                  }`}
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </button>
            );
          })}
          <span className="ml-2 text-xs font-medium text-slate-600">
            {rating} / 5
          </span>
        </div>
        {ratingError && (
          <p
            id={ratingErrorId}
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600"
          >
            {ratingError}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-textarea`}
          className="block text-sm font-medium text-slate-700"
        >
          Your review
        </label>
        <textarea
          id={`${idPrefix}-textarea`}
          name="review"
          rows={3}
          value={reviewText}
          onChange={(event) => onReviewTextChange(event.target.value)}
          aria-invalid={Boolean(reviewError)}
          aria-describedby={reviewError ? reviewErrorId : undefined}
          placeholder="Share what you liked or disliked about this product..."
          className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
        />
        {reviewError && (
          <p
            id={reviewErrorId}
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600"
          >
            {reviewError}
          </p>
        )}
      </div>
    </div>
  );
}

interface CreateReviewFormProps {
  productId: string;
  isAuthenticated: boolean;
  hasExistingReview: boolean;
}

export function CreateReviewForm({
  productId,
  isAuthenticated,
  hasExistingReview,
}: CreateReviewFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  const [state, formAction] = useActionState(
    async (
      prevState: ActionResult<Review>,
      formData: FormData,
    ): Promise<ActionResult<Review>> => {
      const clientParsed = createReviewSchema.safeParse({
        productId: formData.get("productId"),
        review: formData.get("review"),
        rating: formData.get("rating"),
      });

      if (!clientParsed.success) {
        return {
          success: false,
          message: "Please fix the highlighted review fields.",
          errors: formatZodErrors(clientParsed.error),
        };
      }

      const result = await createReviewAction(prevState, formData);

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to post a review.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return result;
      }

      if (!result.success) {
        if (result.message && !result.errors) {
          toast.error(result.message);
        }
        return result;
      }

      setRating(5);
      setReviewText("");
      toast.success(result.message ?? "Your review has been published.");
      router.refresh();
      return result;
    },
    INITIAL_REVIEW_STATE,
  );

  if (!isAuthenticated) {
    const loginHref = `/login?callbackUrl=${encodeURIComponent(`/products/${productId}#reviews`)}`;
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
        <h3 className="text-base font-semibold text-slate-900">
          Write a customer review
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Sign in to share your rating and feedback with other shoppers.
        </p>
        <Link
          href={loginHref}
          className="mt-4 inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Sign in to review
        </Link>
      </div>
    );
  }

  if (hasExistingReview) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
        <h3 className="text-sm font-semibold text-emerald-900">
          You have already reviewed this product
        </h3>
        <p className="mt-1 text-xs leading-5 text-emerald-800 sm:text-sm">
          Find your review in the list below if you would like to edit your
          rating or remove it.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      noValidate
      className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6"
    >
      <input type="hidden" name="productId" value={productId} />

      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">
          Write a customer review
        </h3>
        <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
          Rate your experience from 1 to 5 stars.
        </p>
      </div>

      {!state.success && state.message && !state.errors && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 sm:text-sm"
        >
          {state.message}
        </div>
      )}

      <ReviewFormFields
        idPrefix="create-review"
        rating={rating}
        onRatingChange={setRating}
        reviewText={reviewText}
        onReviewTextChange={setReviewText}
        ratingError={state.errors?.rating?.[0]}
        reviewError={state.errors?.review?.[0]}
      />

      <div className="mt-4">
        <SubmitButton
          label="Post review"
          pendingLabel="Publishing..."
          className="sm:w-auto sm:px-6"
        />
      </div>
    </form>
  );
}

interface EditReviewFormProps {
  reviewId: string;
  productId: string;
  initialReview: string;
  initialRating: number;
  onCancel: () => void;
  onSaved: () => void;
}

function EditReviewForm({
  reviewId,
  productId,
  initialReview,
  initialRating,
  onCancel,
  onSaved,
}: EditReviewFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [rating, setRating] = useState(initialRating);
  const [reviewText, setReviewText] = useState(initialReview);

  const [editState, editFormAction] = useActionState(
    async (
      prevState: ActionResult<Review>,
      formData: FormData,
    ): Promise<ActionResult<Review>> => {
      const clientParsed = updateReviewSchema.safeParse({
        reviewId: formData.get("reviewId"),
        productId: formData.get("productId"),
        review: formData.get("review"),
        rating: formData.get("rating"),
      });

      if (!clientParsed.success) {
        return {
          success: false,
          message: "Please fix the highlighted review fields.",
          errors: formatZodErrors(clientParsed.error),
        };
      }

      const result = await updateReviewAction(prevState, formData);

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to edit your review.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return result;
      }

      if (!result.success) {
        if (result.message && !result.errors) {
          toast.error(result.message);
        }
        return result;
      }

      onSaved();
      toast.success(result.message ?? "Your review has been updated.");
      router.refresh();
      return result;
    },
    INITIAL_REVIEW_STATE,
  );

  return (
    <form
      action={editFormAction}
      noValidate
      className="mt-4 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/30 p-4"
    >
      <input type="hidden" name="reviewId" value={reviewId} />
      <input type="hidden" name="productId" value={productId} />

      {!editState.success && editState.message && !editState.errors && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700"
        >
          {editState.message}
        </div>
      )}

      <ReviewFormFields
        idPrefix={`edit-review-${reviewId}`}
        rating={rating}
        onRatingChange={setRating}
        reviewText={reviewText}
        onReviewTextChange={setReviewText}
        ratingError={editState.errors?.rating?.[0]}
        reviewError={editState.errors?.review?.[0]}
      />

      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
        <SubmitButton
          label="Save review"
          pendingLabel="Updating..."
          className="!w-auto px-4 py-2"
        />
      </div>
    </form>
  );
}

interface ReviewOwnerControlsProps {
  reviewId: string;
  productId: string;
  initialReview: string;
  initialRating: number;
}

export function ReviewOwnerControls({
  reviewId,
  productId,
  initialReview,
  initialRating,
}: ReviewOwnerControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, startDeleteTransition] = useTransition();

  const handleOpenEdit = () => {
    setConfirmDelete(false);
    setIsEditing(true);
  };

  const handleDelete = () => {
    if (isDeleting) return;

    startDeleteTransition(async () => {
      const result = await deleteReviewAction(reviewId, productId);

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to delete your review.");
        router.push(
          getLoginRedirectUrl(pathname, {
            sessionExpired: result.sessionExpired,
          }),
        );
        return;
      }

      if (!result.success) {
        toast.error(result.message ?? "Unable to delete review.");
        return;
      }

      setConfirmDelete(false);
      toast.success(result.message ?? "Your review has been deleted.");
      router.refresh();
    });
  };

  if (isEditing) {
    return (
      <EditReviewForm
        reviewId={reviewId}
        productId={productId}
        initialReview={initialReview}
        initialRating={initialRating}
        onCancel={() => setIsEditing(false)}
        onSaved={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
      <button
        type="button"
        onClick={handleOpenEdit}
        disabled={isDeleting}
        className="text-xs font-semibold text-emerald-700 transition hover:text-emerald-800 hover:underline disabled:opacity-50"
      >
        Edit review
      </button>

      {confirmDelete ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Confirm delete"}
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            disabled={isDeleting}
            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          disabled={isDeleting}
          className="text-xs font-semibold text-rose-600 transition hover:text-rose-700 hover:underline disabled:opacity-50"
        >
          Delete
        </button>
      )}
    </div>
  );
}
