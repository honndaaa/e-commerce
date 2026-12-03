"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { toast } from "sonner";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { formatZodErrors, loginSchema } from "@/lib/validations";
import type { ActionResult } from "@/types/api";

interface LoginStatusBanner {
  message: string;
  tone: "success" | "warning";
}

interface LoginFormProps {
  callbackUrl: string;
  statusBanner?: LoginStatusBanner | null;
  clearStaleSession?: boolean;
}

const INITIAL_STATE: ActionResult = {
  success: false,
};

function resolveSignInErrorMessage(rawError?: string | null): string {
  if (!rawError || rawError === "CredentialsSignin") {
    return "Incorrect email or password.";
  }
  if (rawError === "Configuration") {
    return "Authentication is misconfigured on the server.";
  }
  if (rawError === "AccessDenied") {
    return "Access denied.";
  }
  return rawError;
}

export function LoginForm({
  callbackUrl,
  statusBanner,
  clearStaleSession = false,
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const clearedCookieRef = useRef(false);

  useEffect(() => {
    if (!clearStaleSession || clearedCookieRef.current) return;
    clearedCookieRef.current = true;
    void signOut({ redirect: false });
  }, [clearStaleSession]);

  const [state, formAction] = useActionState(
    async (_prevState: ActionResult, formData: FormData): Promise<ActionResult> => {
      const parsed = loginSchema.safeParse({
        email: formData.get("email"),
        password: formData.get("password"),
      });

      if (!parsed.success) {
        return {
          success: false,
          message: "Please fix the highlighted fields.",
          errors: formatZodErrors(parsed.error),
        };
      }

      let result: Awaited<ReturnType<typeof signIn>> | undefined;
      try {
        result = await signIn("credentials", {
          email: parsed.data.email,
          password: parsed.data.password,
          callbackUrl,
          redirect: false,
        });
      } catch {
        const fallbackError =
          "Unable to sign in right now. Please try again.";
        toast.error(fallbackError);
        return {
          success: false,
          message: fallbackError,
        };
      }

      if (!result || !result.ok || result.error) {
        const errorMessage = resolveSignInErrorMessage(result?.error);
        toast.error(errorMessage);
        return {
          success: false,
          message: errorMessage,
        };
      }

      toast.success("Signed in successfully.");
      router.push(callbackUrl);
      router.refresh();

      return {
        success: true,
      };
    },
    INITIAL_STATE,
  );

  const emailError = state.errors?.email?.[0];
  const passwordError = state.errors?.password?.[0];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Sign in to your account
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Welcome back! Enter your credentials to continue shopping.
        </p>
      </div>

      {statusBanner && (
        <div
          role="status"
          className={`mb-5 rounded-lg border px-4 py-3 text-sm font-medium ${
            statusBanner.tone === "warning"
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {statusBanner.message}
        </div>
      )}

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
            htmlFor="login-email"
            className="block text-sm font-medium text-slate-700"
          >
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "login-email-error" : undefined}
            placeholder="you@example.com"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20"
          />
          {emailError && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {emailError}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder="Enter your password"
          error={passwordError}
          labelAction={
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 hover:underline"
            >
              Forgot password?
            </Link>
          }
        />

        <div className="pt-2">
          <SubmitButton label="Sign in" pendingLabel="Signing in..." />
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
