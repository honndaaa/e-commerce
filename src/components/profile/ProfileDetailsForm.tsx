"use client";

import { useActionState, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  updateProfileAction,
  type UpdatedProfileData,
} from "@/actions/profile.actions";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getLoginRedirectUrl } from "@/lib/client-navigation";
import { formatZodErrors, updateProfileSchema } from "@/lib/validations";
import type { ActionResult } from "@/types/api";

interface ProfileDetailsFormProps {
  initialName: string;
  initialEmail: string;
  initialPhone: string;
}

const INITIAL_STATE: ActionResult<UpdatedProfileData> = {
  success: false,
};

export function ProfileDetailsForm({
  initialName,
  initialEmail,
  initialPhone,
}: ProfileDetailsFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { update: updateSession } = useSession();

  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);

  const [savedSnapshot, setSavedSnapshot] = useState({
    name: initialName,
    email: initialEmail,
    phone: initialPhone,
  });

  const isDirty =
    name.trim() !== savedSnapshot.name.trim() ||
    email.trim().toLowerCase() !== savedSnapshot.email.trim().toLowerCase() ||
    phone.trim() !== savedSnapshot.phone.trim();

  const [state, formAction] = useActionState(
    async (
      prevState: ActionResult<UpdatedProfileData>,
      formData: FormData,
    ): Promise<ActionResult<UpdatedProfileData>> => {
      const rawValues = {
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
      };

      const clientParsed = updateProfileSchema.safeParse(rawValues);
      if (!clientParsed.success) {
        return {
          success: false,
          message: "Please fix the highlighted profile fields.",
          errors: formatZodErrors(clientParsed.error),
        };
      }

      if (!clientParsed.data.phone && savedSnapshot.phone) {
        return {
          success: false,
          message: "Please fix the highlighted profile fields.",
          errors: {
            phone: ["Phone number is required"],
          },
        };
      }

      const result = await updateProfileAction(prevState, formData);

      if (result.requiresLogin) {
        toast.info(result.message ?? "Please sign in to update your profile.");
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

      if (result.data) {
        setName(result.data.name);
        setEmail(result.data.email);
        setPhone(result.data.phone);
        setSavedSnapshot(result.data);
        await updateSession({
          name: result.data.name,
          email: result.data.email,
        });
      }

      toast.success(result.message ?? "Profile updated successfully.");
      router.refresh();
      return result;
    },
    INITIAL_STATE,
  );

  const handleReset = () => {
    setName(savedSnapshot.name);
    setEmail(savedSnapshot.email);
    setPhone(savedSnapshot.phone);
  };

  const nameError = state.errors?.name?.[0];
  const emailError = state.errors?.email?.[0];
  const phoneError = state.errors?.phone?.[0];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Personal details
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Keep your contact information accurate for orders and delivery
            updates.
          </p>
        </div>

        {isDirty && (
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Reset
          </button>
        )}
      </div>

      {!state.success && state.message && !state.errors && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {state.message}
        </div>
      )}

      {state.success && state.message && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {state.message}
        </div>
      )}

      <form action={formAction} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-sm font-medium text-slate-700"
          >
            Full name
          </label>
          <input
            id="profile-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "profile-name-error" : undefined}
            placeholder="Your full name"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
          />
          {nameError && (
            <p
              id="profile-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {nameError}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-email"
              className="block text-sm font-medium text-slate-700"
            >
              Email address
            </label>
            <input
              id="profile-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(emailError)}
              aria-describedby={
                emailError ? "profile-email-error" : "profile-email-hint"
              }
              placeholder="you@example.com"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
            />
            {!emailError && (
              <p
                id="profile-email-hint"
                className="mt-1.5 text-xs text-slate-500"
              >
                Leave unchanged to keep your current email.
              </p>
            )}
            {emailError && (
              <p
                id="profile-email-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {emailError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="block text-sm font-medium text-slate-700"
            >
              Phone number
            </label>
            <input
              id="profile-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              aria-invalid={Boolean(phoneError)}
              aria-describedby={
                phoneError ? "profile-phone-error" : "profile-phone-hint"
              }
              placeholder="01012345678"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
            />
            {!phoneError && (
              <p
                id="profile-phone-hint"
                className="mt-1.5 text-xs text-slate-500"
              >
                Egyptian mobile number (010, 011, 012, or 015).
              </p>
            )}
            {phoneError && (
              <p
                id="profile-phone-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {phoneError}
              </p>
            )}
          </div>
        </div>

        <div className="pt-2">
          <SubmitButton
            label="Save profile changes"
            pendingLabel="Saving changes..."
            disabled={!isDirty}
            className="sm:w-auto sm:px-6"
          />
        </div>
      </form>
    </section>
  );
}
