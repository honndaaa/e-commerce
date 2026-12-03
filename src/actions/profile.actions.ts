"use server";

import { revalidatePath } from "next/cache";
import {
  handleActionError,
  requireActionAccessToken,
} from "@/lib/action-utils";
import { apiFetch } from "@/lib/api";
import { formatZodErrors, updateProfileSchema } from "@/lib/validations";
import { getUserById } from "@/services/users";
import type { ActionResult, UpdateProfileResponse } from "@/types/api";

export interface UpdatedProfileData {
  name: string;
  email: string;
  phone: string;
}

/**
 * Route API rejects PUT /users/updateMe with HTTP 400 if the user's current
 * email is re-sent unchanged, so `email` is included only when modified.
 */
export async function updateProfileAction(
  _prevState: ActionResult<UpdatedProfileData>,
  formData: FormData,
): Promise<ActionResult<UpdatedProfileData>> {
  const auth = await requireActionAccessToken(
    "Please sign in to update your profile.",
    { requireUserId: true },
  );
  if ("failure" in auth) {
    return auth.failure;
  }

  const parsed = updateProfileSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted profile fields.",
      errors: formatZodErrors(parsed.error),
    };
  }

  try {
    const currentProfile = await getUserById(auth.userId, {
      token: auth.token,
    });

    if (!parsed.data.phone && currentProfile?.phone) {
      return {
        success: false,
        message: "Please fix the highlighted profile fields.",
        errors: {
          phone: ["Phone number is required"],
        },
      };
    }

    const currentEmail = (currentProfile?.email ?? "").trim().toLowerCase();
    const nextEmail = parsed.data.email.trim();
    const emailChanged =
      Boolean(nextEmail) && nextEmail.toLowerCase() !== currentEmail;

    const requestBody: { name: string; email?: string; phone?: string } = {
      name: parsed.data.name,
    };

    if (emailChanged) {
      requestBody.email = nextEmail;
    }

    if (parsed.data.phone) {
      requestBody.phone = parsed.data.phone;
    }

    const response = await apiFetch<UpdateProfileResponse>("/users/updateMe", {
      method: "PUT",
      token: auth.token,
      cache: "no-store",
      body: JSON.stringify(requestBody),
    });

    const updatedUser = response.data ?? response.user;
    const resolvedName = updatedUser?.name ?? parsed.data.name;
    const resolvedEmail = updatedUser?.email ?? parsed.data.email;
    const resolvedPhone =
      updatedUser?.phone ?? parsed.data.phone ?? currentProfile?.phone ?? "";

    revalidatePath("/profile");
    revalidatePath("/", "layout");

    return {
      success: true,
      message: response.message ?? "Profile details updated successfully.",
      data: {
        name: resolvedName,
        email: resolvedEmail,
        phone: resolvedPhone,
      },
    };
  } catch (error) {
    return handleActionError<UpdatedProfileData>(
      error,
      "Unable to update your profile. Please try again.",
    );
  }
}
