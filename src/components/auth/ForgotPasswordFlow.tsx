"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import {
  forgotPasswordAction,
  resendResetCodeAction,
  resetPasswordAction,
  restartForgotPasswordAction,
  verifyResetCodeAction,
} from "@/actions/auth.actions";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { ActionResult } from "@/types/api";

export type ForgotPasswordStep = "email" | "verify" | "reset";

interface ForgotPasswordFlowProps {
  step: ForgotPasswordStep;
  email: string;
}

const INITIAL_STATE: ActionResult = {
  success: false,
};

const STEPS: { id: ForgotPasswordStep; number: number; label: string }[] = [
  { id: "email", number: 1, label: "Email" },
  { id: "verify", number: 2, label: "Verify code" },
  { id: "reset", number: 3, label: "New password" },
];

function ResendCodeButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="text-xs font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Sending code..." : "Resend verification code"}
    </button>
  );
}

function StepEmailForm({ initialEmail }: { initialEmail: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [state, formAction] = useActionState(
    forgotPasswordAction,
    INITIAL_STATE,
  );
  const emailError = state.errors?.email?.[0];

  return (
    <form action={formAction} noValidate className="space-y-4">
      {!state.success && state.message && !state.errors && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {state.message}
        </div>
      )}

      <div>
        <label
          htmlFor="forgot-email"
          className="block text-sm font-medium text-slate-700"
        >
          Account email address
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? "forgot-email-error" : undefined}
          placeholder="you@example.com"
          className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
        />
        {emailError && (
          <p
            id="forgot-email-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600"
          >
            {emailError}
          </p>
        )}
      </div>

      <div className="pt-2">
        <SubmitButton label="Send reset code" pendingLabel="Sending code..." />
      </div>
    </form>
  );
}

function StepVerifyForm({ email }: { email: string }) {
  const [resetCode, setResetCode] = useState("");
  const [verifyState, verifyAction] = useActionState(
    verifyResetCodeAction,
    INITIAL_STATE,
  );
  const [resendState, resendAction] = useActionState(
    resendResetCodeAction,
    INITIAL_STATE,
  );

  const codeError = verifyState.errors?.resetCode?.[0];

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
        We sent a verification code to{" "}
        <span className="font-semibold text-slate-900">{email}</span>.
      </div>

      {!verifyState.success && verifyState.message && !verifyState.errors && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {verifyState.message}
        </div>
      )}

      {resendState.message && (
        <div
          role={resendState.success ? "status" : "alert"}
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            resendState.success
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {resendState.message}
        </div>
      )}

      <form action={verifyAction} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="verify-reset-code"
            className="block text-sm font-medium text-slate-700"
          >
            Verification code
          </label>
          <input
            id="verify-reset-code"
            name="resetCode"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={resetCode}
            onChange={(event) => setResetCode(event.target.value)}
            aria-invalid={Boolean(codeError)}
            aria-describedby={codeError ? "verify-code-error" : undefined}
            placeholder="Enter the 6-digit code"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm tracking-widest text-slate-900 placeholder:tracking-normal placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
          />
          {codeError && (
            <p
              id="verify-code-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {codeError}
            </p>
          )}
        </div>

        <SubmitButton label="Verify code" pendingLabel="Verifying code..." />
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <form action={resendAction}>
          <ResendCodeButton />
        </form>
        <form action={restartForgotPasswordAction}>
          <button
            type="submit"
            className="text-xs font-medium text-slate-500 hover:text-slate-800 hover:underline"
          >
            Use a different email
          </button>
        </form>
      </div>
    </div>
  );
}

function StepResetPasswordForm({ email }: { email: string }) {
  const [newPassword, setNewPassword] = useState("");
  const [state, formAction] = useActionState(
    resetPasswordAction,
    INITIAL_STATE,
  );
  const passwordError = state.errors?.newPassword?.[0];

  return (
    <form action={formAction} noValidate className="space-y-4">
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        Code verified for <span className="font-semibold">{email}</span>. Choose
        your new password below.
      </div>

      {!state.success && state.message && !state.errors && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {state.message}
        </div>
      )}

      <PasswordInput
        id="reset-new-password"
        name="newPassword"
        label="New password"
        value={newPassword}
        onChange={setNewPassword}
        autoComplete="new-password"
        placeholder="Enter a new password"
        hint="Minimum 8 characters, at least 1 uppercase letter and 1 number."
        error={passwordError}
      />

      <div className="pt-2">
        <SubmitButton
          label="Reset password"
          pendingLabel="Updating password..."
        />
      </div>
    </form>
  );
}

export function ForgotPasswordFlow({ step, email }: ForgotPasswordFlowProps) {
  const activeIndex = STEPS.findIndex((item) => item.id === step);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Reset your password
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Follow the three steps below to recover access to your account.
        </p>
      </div>

      {/* Step Indicator */}
      <ol
        aria-label="Password reset progress"
        className="mb-6 grid grid-cols-1 gap-2 sm:grid-cols-3"
      >
        {STEPS.map((item, index) => {
          const isCurrent = index === activeIndex;
          const isComplete = index < activeIndex;
          return (
            <li
              key={item.id}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium ${
                isCurrent
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : isComplete
                    ? "border-emerald-200 bg-emerald-50/50 text-emerald-700"
                    : "border-slate-200 bg-slate-50 text-slate-500"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  isCurrent || isComplete
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {isComplete ? "✓" : item.number}
              </span>
              <span className="truncate">{item.label}</span>
            </li>
          );
        })}
      </ol>

      {step === "email" && <StepEmailForm initialEmail={email} />}
      {step === "verify" && <StepVerifyForm email={email} />}
      {step === "reset" && <StepResetPasswordForm email={email} />}

      <p className="mt-6 text-center text-sm text-slate-600">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
