"use client";

import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";

export interface StudioUser {
  id: string;
  name: string;
  email: string;
  role?: string;
  org_id?: string;
  org_name?: string;
  username?: string | null;
  displayUsername?: string | null;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export const authClient = createAuthClient({
  baseURL:
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined" ? window.location.origin : "http://localhost:3892"),
  plugins: [usernameClient()],
});

export const { signIn, signOut, signUp } = authClient;

/**
 * Enhanced useSession hook with typed Studio SaaS user attributes.
 */
export function useSession() {
  const result = authClient.useSession();
  return {
    ...result,
    data: result.data
      ? {
          ...result.data,
          user: result.data.user as unknown as StudioUser,
        }
      : null,
  };
}
