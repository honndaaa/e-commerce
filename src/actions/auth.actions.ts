"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  getActionErrorMessage,
  isUnauthorizedApiError,
  requireActionAccessToken,
} from "@/lib/action-utils";
import { apiFetch } from "@/lib/api";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  formatZodErrors,
  registerSchema,
  resetPasswordSchema,
  verifyResetCodeSchema,
} from "@/lib/validations";
import type { ActionResult, AuthResponse } from "@/types/api";

const FP_EMAIL_COOKIE = "fp_email";
const FP_VERIFIED_COOKIE = "fp_verified";
const FP_COOKIE_MAX_AGE = 60 * 15;

async function getForgotPasswordCookieOptions() {
  const headerList = await headers();
  const forwardedProto = headerList
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const isHttps =
    forwardedProto === "https" ||
    Boolean(process.env.NEXTAUTH_URL?.trim().startsWith("https://"));

  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/forgot-password",
    maxAge: FP_COOKIE_MAX_AGE,
  };
}

export async function registerAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    rePassword: formData.get("rePassword"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted fields.",
      errors: formatZodErrors(parsed.error),
    };
  }

  let succeeded = false;

  try {
    await apiFetch<AuthResponse>("/auth/signup", {
      method: "POST",
      auth: false,
      cache: "no-store",
      body: JSON.stringify(parsed.data),
    });
    succeeded = true;
  } catch (error) {
    return {
      success: false,
      message: getActionErrorMessage(
        error,
        "Unable to create your account. Please try again.",
      ),
    };
  }

  if (succeeded) {
    revalidatePath("/login");
    redirect("/login?registered=1");
  }

  return { success: false };
}

export async function forgotPasswordAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please enter a valid email address.",
      errors: formatZodErrors(parsed.error),
    };
  }

  let succeeded = false;

  try {
    await apiFetch<{ statusMsg?: string; message?: string }>(
      "/auth/forgotPasswords",
      {
        method: "POST",
        auth: false,
        cache: "no-store",
        body: JSON.stringify(parsed.data),
      },
    );

    const cookieStore = await cookies();
    const cookieOptions = await getForgotPasswordCookieOptions();
    cookieStore.set(FP_EMAIL_COOKIE, parsed.data.email, cookieOptions);
    cookieStore.delete({ name: FP_VERIFIED_COOKIE, path: "/forgot-password" });
    succeeded = true;
  } catch (error) {
    return {
      success: false,
      message: getActionErrorMessage(
        error,
        "Failed to send reset code. Please check your email and try again.",
      ),
    };
  }

  if (succeeded) {
    revalidatePath("/forgot-password");
    redirect("/forgot-password?step=verify");
  }

  return { success: false };
}

export async function verifyResetCodeAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const cookieStore = await cookies();
  const email = cookieStore.get(FP_EMAIL_COOKIE)?.value;

  if (!email) {
    return {
      success: false,
      message: "Your reset session expired. Please enter your email again.",
    };
  }

  const parsed = verifyResetCodeSchema.safeParse({
    resetCode: formData.get("resetCode"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please enter the verification code from your email.",
      errors: formatZodErrors(parsed.error),
    };
  }

  let succeeded = false;

  try {
    await apiFetch<{ status?: string; message?: string }>(
      "/auth/verifyResetCode",
      {
        method: "POST",
        auth: false,
        cache: "no-store",
        body: JSON.stringify(parsed.data),
      },
    );

    cookieStore.set(
      FP_VERIFIED_COOKIE,
      "1",
      await getForgotPasswordCookieOptions(),
    );
    succeeded = true;
  } catch (error) {
    return {
      success: false,
      message: getActionErrorMessage(
        error,
        "Invalid or expired verification code.",
      ),
    };
  }

  if (succeeded) {
    revalidatePath("/forgot-password");
    redirect("/forgot-password?step=reset");
  }

  return { success: false };
}

export async function resendResetCodeAction(): Promise<ActionResult> {
  const cookieStore = await cookies();
  const email = cookieStore.get(FP_EMAIL_COOKIE)?.value;

  if (!email) {
    return {
      success: false,
      message: "Your reset session expired. Please start over with your email.",
    };
  }

  const parsed = forgotPasswordSchema.safeParse({ email });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid reset session email. Please start over.",
    };
  }

  try {
    await apiFetch<{ statusMsg?: string; message?: string }>(
      "/auth/forgotPasswords",
      {
        method: "POST",
        auth: false,
        cache: "no-store",
        body: JSON.stringify(parsed.data),
      },
    );

    cookieStore.set(
      FP_EMAIL_COOKIE,
      parsed.data.email,
      await getForgotPasswordCookieOptions(),
    );

    return {
      success: true,
      message: "A new verification code has been sent to your email.",
    };
  } catch (error) {
    return {
      success: false,
      message: getActionErrorMessage(
        error,
        "Failed to resend verification code. Please try again.",
      ),
    };
  }
}

export async function restartForgotPasswordAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: FP_EMAIL_COOKIE, path: "/forgot-password" });
  cookieStore.delete({ name: FP_VERIFIED_COOKIE, path: "/forgot-password" });
  revalidatePath("/forgot-password");
  redirect("/forgot-password");
}

export async function resetPasswordAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const cookieStore = await cookies();
  const email = cookieStore.get(FP_EMAIL_COOKIE)?.value;
  const verified = cookieStore.get(FP_VERIFIED_COOKIE)?.value;

  if (!email || verified !== "1") {
    return {
      success: false,
      message:
        "Please verify your email reset code before setting a new password.",
    };
  }

  const parsed = resetPasswordSchema.safeParse({
    email,
    newPassword: formData.get("newPassword"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted fields.",
      errors: formatZodErrors(parsed.error),
    };
  }

  let succeeded = false;

  try {
    await apiFetch<{ token?: string; message?: string }>(
      "/auth/resetPassword",
      {
        method: "PUT",
        auth: false,
        cache: "no-store",
        body: JSON.stringify(parsed.data),
      },
    );

    cookieStore.delete({ name: FP_EMAIL_COOKIE, path: "/forgot-password" });
    cookieStore.delete({ name: FP_VERIFIED_COOKIE, path: "/forgot-password" });
    succeeded = true;
  } catch (error) {
    return {
      success: false,
      message: getActionErrorMessage(
        error,
        "Failed to reset password. Please try again.",
      ),
    };
  }

  if (succeeded) {
    revalidatePath("/login");
    redirect("/login?reset=1");
  }

  return { success: false };
}

/**
 * The Route API invalidates the active JWT on password change, so the client
 * calls signOut() after success rather than reusing the old session cookie.
 */
export async function changePasswordAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const auth = await requireActionAccessToken(
    "Please sign in to change your password.",
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    password: formData.get("password"),
    rePassword: formData.get("rePassword"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted fields.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    await apiFetch<AuthResponse>("/users/changeMyPassword", {
      method: "PUT",
      token: auth.token,
      cache: "no-store",
      body: JSON.stringify(parsed.data),
    });

    revalidatePath("/profile");
    revalidatePath("/", "layout");

    return {
      success: true,
      message:
        "Password changed successfully. Please sign in with your new password.",
    };
  } catch (error) {
    if (isUnauthorizedApiError(error)) {
      const msg = error instanceof Error ? error.message.toLowerCase() : "";
      if (msg.includes("token") || msg.includes("log in") || msg.includes("login")) {
        return {
          success: false,
          requiresLogin: true,
          sessionExpired: true,
          message: "Your session has expired. Please sign in again.",
        };
      }
    }

    return {
      success: false,
      message: getActionErrorMessage(
        error,
        "Failed to update password. Please verify your current password.",
      ),
    };
  }
}
