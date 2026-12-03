import { z } from "zod";

export const emailFieldSchema = z
  .string({ error: "Email is required" })
  .trim()
  .min(1, "Email is required")
  .pipe(z.email("Please enter a valid email address"));

export function strongPasswordSchema(requiredMessage = "Password is required") {
  return z
    .string({ error: requiredMessage })
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number");
}

export const egyptianPhoneSchema = z
  .string({ error: "Phone number is required" })
  .trim()
  .regex(
    /^01[0125][0-9]{8}$/,
    "Enter a valid Egyptian mobile number (e.g. 01012345678)",
  );

export const loginSchema = z.object({
  email: emailFieldSchema,
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z
      .string({ error: "Name is required" })
      .trim()
      .min(3, "Name must be at least 3 characters"),
    email: emailFieldSchema,
    password: strongPasswordSchema(),
    rePassword: z
      .string({ error: "Please confirm your password" })
      .min(1, "Please confirm your password"),
    phone: egyptianPhoneSchema,
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });

export const forgotPasswordSchema = z.object({
  email: emailFieldSchema,
});

export const verifyResetCodeSchema = z.object({
  resetCode: z
    .string({ error: "Verification code is required" })
    .trim()
    .min(1, "Verification code is required")
    .regex(/^[0-9]+$/, "Verification code must contain digits only"),
});

export const resetPasswordSchema = z.object({
  email: emailFieldSchema,
  newPassword: strongPasswordSchema("New password is required"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: "Current password is required" })
      .min(1, "Current password is required"),
    password: strongPasswordSchema("New password is required"),
    rePassword: z
      .string({ error: "Please confirm your new password" })
      .min(1, "Please confirm your new password"),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });

export const productIdSchema = z
  .string({ error: "Product ID is required" })
  .trim()
  .min(1, "Product ID is required")
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid product ID");

export const productMutationSchema = z.object({
  productId: productIdSchema,
});

export const addToCartSchema = z.object({
  productId: productIdSchema,
  quantity: z.coerce
    .number({ error: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(99, "Quantity cannot exceed 99")
    .default(1),
});

export const updateCartItemSchema = z.object({
  productId: productIdSchema,
  count: z.coerce
    .number({ error: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(99, "Quantity cannot exceed 99"),
});

export const shippingAddressSchema = z.object({
  details: z
    .string({ error: "Address details are required" })
    .trim()
    .min(5, "Address details must be at least 5 characters")
    .max(200, "Address details cannot exceed 200 characters"),
  phone: egyptianPhoneSchema,
  city: z
    .string({ error: "City is required" })
    .trim()
    .min(2, "City must be at least 2 characters")
    .max(60, "City cannot exceed 60 characters"),
});

export const addAddressSchema = shippingAddressSchema.extend({
  name: z
    .string({ error: "Address label is required" })
    .trim()
    .min(2, "Address label must be at least 2 characters")
    .max(50, "Address label cannot exceed 50 characters"),
});

export const addressIdSchema = z
  .string({ error: "Address ID is required" })
  .trim()
  .min(1, "Address ID is required")
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid address ID");

export const cartIdSchema = z
  .string({ error: "Cart ID is required" })
  .trim()
  .min(1, "Cart ID is required")
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid cart ID");

export const updateProfileSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(60, "Name cannot exceed 60 characters"),
  email: emailFieldSchema,
  phone: z
    .string({ error: "Phone number is required" })
    .trim()
    .refine(
      (value) => value === "" || /^01[0125][0-9]{8}$/.test(value),
      "Enter a valid Egyptian mobile number (e.g. 01012345678)",
    ),
});

export const reviewIdSchema = z
  .string({ error: "Review ID is required" })
  .trim()
  .min(1, "Review ID is required")
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid review ID");

const reviewTextSchema = z
  .string({ error: "Review text is required" })
  .trim()
  .min(3, "Review must be at least 3 characters")
  .max(500, "Review cannot exceed 500 characters");

const reviewRatingSchema = z.coerce
  .number({ error: "Please select a star rating" })
  .int("Rating must be a whole number from 1 to 5")
  .min(1, "Please select at least 1 star")
  .max(5, "Rating cannot exceed 5 stars");

export const createReviewSchema = z.object({
  productId: productIdSchema,
  review: reviewTextSchema,
  rating: reviewRatingSchema,
});

export const updateReviewSchema = z.object({
  reviewId: reviewIdSchema,
  productId: productIdSchema.optional(),
  review: reviewTextSchema,
  rating: reviewRatingSchema,
});

export const deleteReviewSchema = z.object({
  reviewId: reviewIdSchema,
  productId: productIdSchema.optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type VerifyResetCodeInput = z.infer<typeof verifyResetCodeSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ProductMutationInput = z.infer<typeof productMutationSchema>;
export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type AddAddressInput = z.infer<typeof addAddressSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;

export function formatZodErrors<T extends Record<string, unknown>>(
  error: z.ZodError<T>,
): Record<string, string[]> {
  const { fieldErrors } = z.flattenError(error);
  const formatted: Record<string, string[]> = {};

  for (const [field, messages] of Object.entries(fieldErrors)) {
    if (Array.isArray(messages)) {
      const validMessages = messages.filter(
        (msg): msg is string => typeof msg === "string",
      );
      if (validMessages.length > 0) {
        formatted[field] = validMessages;
      }
    }
  }

  return formatted;
}
