"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { changePasswordAction } from "@/actions/auth.actions";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getLoginRedirectUrl } from "@/lib/client-navigation";
import type { ActionResult } from "@/types/api";

const INITIAL_STATE: ActionResult = {
  success: false,
};

export function ChangePasswordForm() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");

  const [state, formAction] = useActionState(
    async (
      prevState: ActionResult,
      formData: FormData,
    ): Promise<ActionResult> => {
      const result = await changePasswordAction(prevState, formData);

      if (result.requiresLogin) {
        toast.error(result.message ?? "Please sign in again.");
        router.push(
          getLoginRedirectUrl("/profile", {
            sessionExpired: result.sessionExpired,
          }),
        );
        return result;
      }

      if (result.success) {
        toast.success(
          result.message ?? "Password updated. Redirecting to sign in...",
        );
        // Clear the invalidated session so the user re-authenticates with the new password.
        await signOut({ callbackUrl: "/login?passwordChanged=1" });
        return result;
      }

      if (result.message && !result.errors) {
        toast.error(result.message);
      }

      return result;
    },
    INITIAL_STATE,
  );

  const currentPasswordError = state.errors?.currentPassword?.[0];
  const passwordError = state.errors?.password?.[0];
  const rePasswordError = state.errors?.rePassword?.[0];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Change password
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          For security, changing your password signs you out so you can re-authenticate
          with your new credentials.
        </p>
      </div>

      {!state.success && state.message && !state.errors && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {state.message}
        </div>
      )}

      <form action={formAction} noValidate className="space-y-4">
        <PasswordInput
          id="change-current-password"
          name="currentPassword"
          label="Current password"
          value={currentPassword}
          onChange={setCurrentPassword}
          autoComplete="current-password"
          placeholder="Enter your current password"
          error={currentPasswordError}
        />

        <PasswordInput
          id="change-new-password"
          name="password"
          label="New password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Create a new strong password"
          hint="Minimum 8 characters, at least 1 uppercase letter and 1 number."
          error={passwordError}
        />

        <PasswordInput
          id="change-re-password"
          name="rePassword"
          label="Confirm new password"
          value={rePassword}
          onChange={setRePassword}
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          error={rePasswordError}
        />

        <div className="pt-2">
          <SubmitButton
            label="Update password"
            pendingLabel="Updating password..."
          />
        </div>
      </form>
    </div>
  );
}
