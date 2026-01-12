// Auth configuration re-export for API routes
// This file re-exports authOptions from the NextAuth configuration
// to make it easier to import in API routes

import NextAuth, { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    // Google OAuth Provider
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      // SMART MERGE: We allow linking because we trust Google's email verification.
      // This prevents "Account associated with another provider" errors
      // and allows users to seamlessly switch between Password and Google.
      allowDangerousEmailAccountLinking: true,
    }),
    // Credentials Provider (Email/Password)
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { artist: true },
        });

        if (!user || !user.password) {
          throw new Error("Invalid credentials");
        }

        // Check if account is locked
        if (user.lockedUntil && new Date() < user.lockedUntil) {
          const minutesRemaining = Math.ceil(
            (user.lockedUntil.getTime() - Date.now()) / 60000,
          );
          throw new Error(
            `Account locked. Try again in ${minutesRemaining} minute(s).`,
          );
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password,
        );

        if (!isValid) {
          // Increment failed login attempts
          const newAttempts = (user.failedLoginAttempts || 0) + 1;
          const MAX_ATTEMPTS = 5;
          const LOCKOUT_MINUTES = 15;

          if (newAttempts >= MAX_ATTEMPTS) {
            // Lock the account
            await prisma.user.update({
              where: { id: user.id },
              data: {
                failedLoginAttempts: newAttempts,
                lockedUntil: new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000),
              },
            });
            throw new Error(
              `Too many failed attempts. Account locked for ${LOCKOUT_MINUTES} minutes.`,
            );
          } else {
            await prisma.user.update({
              where: { id: user.id },
              data: { failedLoginAttempts: newAttempts },
            });
            throw new Error(
              `Invalid credentials. ${MAX_ATTEMPTS - newAttempts} attempts remaining.`,
            );
          }
        }

        // Successful login - reset failed attempts and update last login
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
          },
        });

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          image: user.profilePicture,
          name: user.name,
          artistId: user.artist?.id, // Add artistId to user object
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  debug: false, // Turn off NextAuth debug logging
  events: {
    // Audit logs eventually, but removed console PII for now
  },
  pages: {
    signIn: "/login",
    error: "/login", // Redirect errors to login page
  },
  callbacks: {
    async signIn({ user, account }) {
      try {
        // For Google SSO, mark user as Google auth provider
        if (account?.provider === "google" && user.email) {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email },
          });

          if (existingUser) {
            // Update authProvider if not already set
            if (existingUser.authProvider !== "google") {
              await prisma.user.update({
                where: { id: existingUser.id },
                data: { authProvider: "google" },
              });
            }
          }
        }
        return true;
      } catch (error) {
        console.error("SignIn Callback Error:", error);
        return true;
      }
    },
    async jwt({ token, user, account, trigger, session }) {
      if (user) {
        token.role = user.role || "CUSTOMER";
        token.id = user.id;
        token.artistId = (user as any).artistId;

        // Fetch latest profile state from DB
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { isProfileComplete: true, role: true },
        });

        token.isProfileComplete = dbUser?.isProfileComplete ?? false;
        token.role = dbUser?.role || token.role;
        token.authProvider = account?.provider || "credentials";
      }

      // Handle session.update() calls
      if (trigger === "update" && session) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          include: { artist: true },
        });

        if (dbUser) {
          token.role = dbUser.role;
          token.isProfileComplete = dbUser.isProfileComplete;
          token.artistId = dbUser.artist?.id;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
        session.user.image = token.picture as string | null | undefined;
        (session.user as any).artistId = token.artistId as string | undefined;
        (session.user as any).isProfileComplete =
          token.isProfileComplete as boolean;
        (session.user as any).authProvider = token.authProvider as string;
      }
      return session;
    },
  },
};

export default authOptions;
