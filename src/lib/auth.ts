import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { jwtDecode, type JwtPayload } from "jwt-decode";
import { extractApiErrorMessage } from "@/lib/api-errors";
import { loginSchema } from "@/lib/validations";
import type {
  ApiErrorPayload,
  AuthResponse,
  VerifyTokenResponse,
} from "@/types/api";

const TOKEN_VERIFY_TTL_MS = 5 * 60 * 1000;

interface RouteJwtPayload extends JwtPayload {
  id?: string;
  _id?: string;
  name?: string;
  role?: string;
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.API_URL?.trim();
  if (!baseUrl) {
    throw new Error("Server configuration error: API_URL is not set.");
  }
  return baseUrl.replace(/\/+$/, "");
}

function getSignInApiUrl(): string {
  return `${getApiBaseUrl()}/auth/signin`;
}

async function verifyTokenWithApi(accessToken: string): Promise<{
  status: "valid" | "invalid" | "unknown";
  userId?: string;
  role?: string;
}> {
  const baseUrl = process.env.API_URL?.trim();
  if (!baseUrl || !accessToken) {
    return { status: "unknown" };
  }

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/+$/, "")}/auth/verifyToken`,
      {
        method: "GET",
        headers: {
          token: accessToken,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      },
    );

    if (response.status === 401 || response.status === 403) {
      return { status: "invalid" };
    }

    if (!response.ok) {
      return { status: "unknown" };
    }

    const payload = (await response.json()) as VerifyTokenResponse;
    return {
      status: "valid",
      userId: payload.decoded?.id ?? payload.decoded?._id,
      role: payload.decoded?.role,
    };
  } catch {
    return { status: "unknown" };
  }
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse({
          email: credentials?.email ?? "",
          password: credentials?.password ?? "",
        });

        if (!parsed.success) {
          const firstIssue = parsed.error.issues[0]?.message;
          throw new Error(
            firstIssue || "Please enter a valid email and password.",
          );
        }

        const signInUrl = getSignInApiUrl();

        let response: Response;
        try {
          response = await fetch(signInUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            cache: "no-store",
            body: JSON.stringify(parsed.data),
          });
        } catch {
          throw new Error(
            "Unable to reach the authentication server. Please try again.",
          );
        }

        const rawText = await response.text();
        let parsedBody: unknown = undefined;
        if (rawText) {
          try {
            parsedBody = JSON.parse(rawText) as unknown;
          } catch {
            parsedBody = undefined;
          }
        }

        if (!response.ok) {
          const errorPayload =
            typeof parsedBody === "object" && parsedBody !== null
              ? (parsedBody as ApiErrorPayload)
              : undefined;
          const fallbackMessage =
            response.status === 400 || response.status === 401
              ? "Incorrect email or password."
              : `Authentication failed (status ${response.status}).`;
          throw new Error(
            extractApiErrorMessage(errorPayload, fallbackMessage),
          );
        }

        const data =
          typeof parsedBody === "object" && parsedBody !== null
            ? (parsedBody as Partial<AuthResponse>)
            : undefined;

        if (!data?.token || !data?.user) {
          throw new Error("Invalid response received from authentication server.");
        }

        let decoded: RouteJwtPayload;
        try {
          decoded = jwtDecode<RouteJwtPayload>(data.token);
        } catch {
          throw new Error("Received a malformed authentication token.");
        }

        const userId = decoded.id ?? decoded._id ?? decoded.sub;
        if (!userId) {
          throw new Error("Authentication token is missing user identity.");
        }

        return {
          id: userId,
          name: data.user.name ?? decoded.name ?? parsed.data.email,
          email: data.user.email ?? parsed.data.email,
          role: data.user.role ?? decoded.role ?? "user",
          accessToken: data.token,
          accessTokenExp: typeof decoded.exp === "number" ? decoded.exp : undefined,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.userId = user.id;
        token.role = user.role;
        token.accessToken = user.accessToken;
        token.accessTokenExp = user.accessTokenExp;
        token.name = user.name;
        token.email = user.email;
        token.verifiedAt = Date.now();
        token.tokenInvalid = false;
        return token;
      }

      if (trigger === "update" && session && typeof session === "object") {
        const updatedSession = session as { name?: unknown; email?: unknown };
        if (
          typeof updatedSession.name === "string" &&
          updatedSession.name.trim()
        ) {
          token.name = updatedSession.name.trim();
        }
        if (
          typeof updatedSession.email === "string" &&
          updatedSession.email.trim()
        ) {
          token.email = updatedSession.email.trim();
        }
      }

      if (
        typeof token.accessTokenExp === "number" &&
        Date.now() >= token.accessTokenExp * 1000
      ) {
        token.tokenInvalid = true;
        token.accessToken = "";
        return token;
      }

      if (token.accessToken && !token.tokenInvalid) {
        const isStale =
          !token.verifiedAt ||
          Date.now() - token.verifiedAt > TOKEN_VERIFY_TTL_MS;

        if (isStale) {
          const verification = await verifyTokenWithApi(token.accessToken);
          if (verification.status === "invalid") {
            token.tokenInvalid = true;
            token.accessToken = "";
          } else if (verification.status === "valid") {
            token.verifiedAt = Date.now();
            token.tokenInvalid = false;
            if (verification.userId) {
              token.userId = verification.userId;
            }
            if (verification.role) {
              token.role = verification.role;
            }
          }
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId ?? token.sub ?? "";
        session.user.role = token.role ?? "user";
        if (typeof token.name === "string" && token.name) {
          session.user.name = token.name;
        }
        if (typeof token.email === "string" && token.email) {
          session.user.email = token.email;
        }
      }
      session.accessToken =
        token.tokenInvalid || !token.accessToken ? undefined : token.accessToken;
      return session;
    },
  },
};
