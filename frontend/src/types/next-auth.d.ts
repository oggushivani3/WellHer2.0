import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      profileCompleted: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    profileCompleted: boolean;
    rememberMe?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    profileCompleted?: boolean;
    sessionExpiresAt?: number;
  }
}
