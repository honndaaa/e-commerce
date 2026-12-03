import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { LoginForm } from "@/components/auth/LoginForm";
import { authOptions } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign In",
};

interface LoginPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
    registered?: string;
    reset?: string;
    passwordChanged?: string;
    sessionExpired?: string;
  }>;
}

const AUTH_PREFIXES = ["/login", "/register", "/forgot-password"];

function resolveSafeCallbackUrl(rawUrl: string | undefined): string {
  if (
    !rawUrl ||
    !rawUrl.startsWith("/") ||
    rawUrl.startsWith("//") ||
    rawUrl.startsWith("/\\")
  ) {
    return "/";
  }
  const pathname = rawUrl.split("?")[0]?.split("#")[0] ?? "/";
  if (
    AUTH_PREFIXES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    )
  ) {
    return "/";
  }
  return rawUrl;
}

function getStatusBanner(params: {
  registered?: string;
  reset?: string;
  passwordChanged?: string;
  sessionExpired?: string;
}): { message: string; tone: "success" | "warning" } | null {
  if (params.sessionExpired === "1") {
    return {
      message: "Your session has expired. Please sign in again to continue.",
      tone: "warning",
    };
  }
  if (params.registered === "1") {
    return {
      message: "Account created successfully. Please sign in to continue.",
      tone: "success",
    };
  }
  if (params.reset === "1") {
    return {
      message: "Password reset successfully. Sign in with your new password.",
      tone: "success",
    };
  }
  if (params.passwordChanged === "1") {
    return {
      message:
        "Password changed successfully. Please sign in with your new password.",
      tone: "success",
    };
  }
  return null;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [params, session] = await Promise.all([
    searchParams,
    getServerSession(authOptions),
  ]);

  const callbackUrl = resolveSafeCallbackUrl(params.callbackUrl);

  if (session?.accessToken) {
    redirect(callbackUrl);
  }

  const statusBanner = getStatusBanner(params);
  const clearStaleSession = Boolean(session || params.sessionExpired === "1");

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <LoginForm
        callbackUrl={callbackUrl}
        statusBanner={statusBanner}
        clearStaleSession={clearStaleSession}
      />
    </div>
  );
}
