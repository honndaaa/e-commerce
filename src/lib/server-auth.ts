import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { isUnauthorizedApiError } from "@/lib/action-utils";
import { authOptions } from "@/lib/auth";

export interface AuthenticatedPageSession {
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  accessToken: string;
}

export async function requirePageSession(
  callbackPath: string,
): Promise<AuthenticatedPageSession> {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken || !session.user?.id) {
    const params = new URLSearchParams({ callbackUrl: callbackPath });
    if (session) {
      params.set("sessionExpired", "1");
    }
    redirect(`/login?${params.toString()}`);
  }

  return {
    userId: session.user.id,
    userName: session.user.name ?? "",
    userEmail: session.user.email ?? "",
    userRole: session.user.role ?? "user",
    accessToken: session.accessToken,
  };
}

export async function runProtectedLoad<T>(
  callbackPath: string,
  loader: () => Promise<T>,
): Promise<T> {
  let unauthorized = false;
  try {
    return await loader();
  } catch (error) {
    if (isUnauthorizedApiError(error)) {
      unauthorized = true;
    } else {
      throw error;
    }
  }

  if (unauthorized) {
    const params = new URLSearchParams({
      callbackUrl: callbackPath,
      sessionExpired: "1",
    });
    redirect(`/login?${params.toString()}`);
  }

  throw new Error("Unexpected authentication state.");
}
