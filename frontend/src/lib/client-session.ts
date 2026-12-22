"use client";

import { createAuthClient } from "better-auth/react";

// Same-origin: baseURL is not needed. For a separate auth server, pass { baseURL }.
export const authClient = createAuthClient();

export function useSessionUser() {
  const { data, isPending, error, refetch } = authClient.useSession();

  return {
    user: data?.user ?? null,
    isPending,
    error,
    refetch,
  };
}
