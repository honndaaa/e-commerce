"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerAction } from "@/actions/auth.actions";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { ActionResult } from "@/types/api";

const INITIAL_STATE: ActionResult = {
  success: false,
};

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");

  const [state, formAction] = useActionState(registerAction, INITIAL_STATE);

  const nameError = state.errors?.name?.[0];
  const emailError = state.errors?.email?.[0];
  const phoneError = state.errors?.phone?.[0];
  const passwordError = state.errors?.password?.[0];
  const rePasswordError = state.errors?.rePassword?.[0];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Create an account
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Join FreshCart to track orders, save wishlist items, and check out faster.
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
        <div>
          <label
            htmlFor="register-name"
            className="block text-sm font-medium text-slate-700"
          >
            Full name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "register-name-error" : undefined}
            placeholder="Ahmed Hassan"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
          />
          {nameError && (
            <p
              id="register-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {nameError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-slate-700"
          >
            Email address
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "register-email-error" : undefined}
            placeholder="you@example.com"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
          />
          {emailError && (
            <p
              id="register-email-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {emailError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-phone"
            className="block text-sm font-medium text-slate-700"
          >
            Phone number
          </label>
          <input
            id="register-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={Boolean(phoneError)}
            aria-describedby={
              phoneError ? "register-phone-error" : "register-phone-hint"
            }
            placeholder="01012345678"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
          />
          {!phoneError && (
            <p id="register-phone-hint" className="mt-1.5 text-xs text-slate-500">
              Egyptian mobile number (starts with 010, 011, 012, or 015).
            </p>
          )}
          {phoneError && (
            <p
              id="register-phone-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {phoneError}
            </p>
          )}
        </div>

        <PasswordInput
          id="register-password"
          name="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Create a strong password"
          hint="Minimum 8 characters, at least 1 uppercase letter and 1 number."
          error={passwordError}
        />

        <PasswordInput
          id="register-rePassword"
          name="rePassword"
          label="Confirm password"
          value={rePassword}
          onChange={setRePassword}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={rePasswordError}
        />

        <div className="pt-2">
          <SubmitButton
            label="Create account"
            pendingLabel="Creating account..."
          />
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
