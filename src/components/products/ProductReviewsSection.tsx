import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { formatDateTime, formatRating } from "@/lib/format";
import {
  getProductReviews,
  getReviewAuthorName,
  getReviewOwnerId,
} from "@/services/reviews";
import {
  CreateReviewForm,
  ReviewOwnerControls,
} from "./ProductReviewControls";
import { StarRating } from "./StarRating";

interface ProductReviewsSectionProps {
  productId: string;
  ratingsAverage: number;
  ratingsQuantity?: number;
}

export async function ProductReviewsSection({
  productId,
  ratingsAverage,
  ratingsQuantity,
}: ProductReviewsSectionProps) {
  const [reviewsResponse, session] = await Promise.all([
    getProductReviews(productId, { limit: 50 }),
    getServerSession(authOptions),
  ]);

  const reviews = reviewsResponse.data;
  const totalReviews = reviewsResponse.results || reviews.length;
  const isAuthenticated = Boolean(session?.accessToken && session?.user?.id);
  const currentUserId = isAuthenticated ? (session?.user?.id ?? null) : null;
  const hasExistingReview = Boolean(
    currentUserId &&
      reviews.some((review) => getReviewOwnerId(review) === currentUserId),
  );

  const displayedCount =
    totalReviews > 0 ? totalReviews : (ratingsQuantity ?? 0);

  return (
    <section
      id="reviews"
      aria-labelledby="product-reviews-heading"
      className="border-t border-slate-200 pt-10"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Summary + Write Review */}
        <div className="space-y-6 lg:col-span-5">
          <div>
            <h2
              id="product-reviews-heading"
              className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
            >
              Customer Reviews
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-slate-900">
                {formatRating(ratingsAverage)}
              </span>
              <div>
                <StarRating rating={ratingsAverage} size="md" />
                <p className="mt-0.5 text-xs text-slate-600">
                  Based on {displayedCount}{" "}
                  {displayedCount === 1 ? "review" : "reviews"}
                </p>
              </div>
            </div>
          </div>

          <CreateReviewForm
            productId={productId}
            isAuthenticated={isAuthenticated}
            hasExistingReview={hasExistingReview}
          />
        </div>

        {/* Right Column: Reviews List */}
        <div className="lg:col-span-7">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
              <h3 className="text-base font-semibold text-slate-900">
                No reviews yet
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Be the first shopper to review this product.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => {
                const ownerId = getReviewOwnerId(review);
                const isOwner = Boolean(
                  currentUserId && ownerId && ownerId === currentUserId,
                );
                const authorName = getReviewAuthorName(review);
                const initial = authorName[0]?.toUpperCase() ?? "U";

                return (
                  <article
                    key={review._id}
                    className={`rounded-2xl border bg-white p-5 shadow-xs ${
                      isOwner
                        ? "border-emerald-200 ring-1 ring-emerald-100"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800"
                        >
                          {initial}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-900">
                              {authorName}
                            </p>
                            {isOwner && (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                Your review
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {formatDateTime(review.updatedAt || review.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <StarRating rating={review.rating} size="sm" />
                        <span className="text-xs font-semibold text-slate-700">
                          {formatRating(review.rating)}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">
                      {review.review}
                    </p>

                    {isOwner && (
                      <ReviewOwnerControls
                        reviewId={review._id}
                        productId={productId}
                        initialReview={review.review}
                        initialRating={review.rating}
                      />
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
