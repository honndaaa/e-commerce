import type { Metadata } from "next";
import { cookies } from "next/headers";
import {
  ForgotPasswordFlow,
  type ForgotPasswordStep,
} from "@/components/auth/ForgotPasswordFlow";

export const metadata: Metadata = {
  title: "Forgot Password",
};

interface ForgotPasswordPageProps {
  searchParams: Promise<{
    step?: string;
  }>;
}

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const [{ step }, cookieStore] = await Promise.all([
    searchParams,
    cookies(),
  ]);

  const email = cookieStore.get("fp_email")?.value ?? "";
  const verified = cookieStore.get("fp_verified")?.value === "1";

  let currentStep: ForgotPasswordStep = "email";
  if (step === "reset" && email && verified) {
    currentStep = "reset";
  } else if ((step === "verify" || step === "reset") && email) {
    currentStep = "verify";
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <ForgotPasswordFlow step={currentStep} email={email} />
    </div>
  );
}
