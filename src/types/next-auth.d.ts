import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
    accessToken?: string;
  }

  interface User {
    id: string;
    role: string;
    accessToken: string;
    accessTokenExp?: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: string;
    role: string;
    accessToken: string;
    accessTokenExp?: number;
    verifiedAt?: number;
    tokenInvalid?: boolean;
  }
}
