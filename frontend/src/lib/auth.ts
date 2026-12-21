import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { loginSchema } from "@/lib/validations/auth";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days max; rememberMe=false enforces 1 day inside jwt()
  },
  pages: {
    signIn: "/login",
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure:
          process.env.NODE_ENV === "production" &&
          !process.env.AUTH_URL?.startsWith("http://localhost"),
      },
    },
  },
  providers: [
    Credentials({
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        rememberMe: { label: "Remember me", type: "text" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse({
          email: rawCredentials?.email,
          password: rawCredentials?.password,
          rememberMe:
            rawCredentials?.rememberMe === true ||
            rawCredentials?.rememberMe === "true",
        });

        if (!parsed.success) {
          return null;
        }

        const { email, password, rememberMe } = parsed.data;

        await connectToDatabase();

        const user = await User.findOne({ email }).select("+passwordHash");
        if (!user || !user.passwordHash) {
          return null;
        }

        const isValidPassword = await bcrypt.compare(
          password,
          user.passwordHash
        );
        if (!isValidPassword) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.preferredName?.trim() || user.name,
          email: user.email,
          profileCompleted: Boolean(user.profileCompleted),
          rememberMe,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.profileCompleted = Boolean(user.profileCompleted);
        token.sessionExpiresAt =
          Date.now() + (user.rememberMe ? THIRTY_DAYS_MS : ONE_DAY_MS);
      }

      if (
        typeof token.sessionExpiresAt === "number" &&
        Date.now() > token.sessionExpiresAt
      ) {
        return null;
      }

      if (trigger === "update" && session) {
        const updated = session as {
          name?: string;
          profileCompleted?: boolean;
        };
        if (typeof updated.name === "string" && updated.name.trim()) {
          token.name = updated.name.trim();
        }
        if (typeof updated.profileCompleted === "boolean") {
          token.profileCompleted = updated.profileCompleted;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.id === "string") {
        session.user.id = token.id;
        session.user.profileCompleted = Boolean(token.profileCompleted);
        if (typeof token.name === "string") {
          session.user.name = token.name;
        }
        if (typeof token.email === "string") {
          session.user.email = token.email;
        }
      }
      return session;
    },
  },
});
