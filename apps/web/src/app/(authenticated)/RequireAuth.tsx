"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { loginUrl } from "@/lib/redirect";

/**
 * Client-side guard: renders nothing until the session is known, then sends guests to /auth
 * with `?next=` set to the current page so they come straight back after signing in.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace(loginUrl(window.location.pathname + window.location.search));
  }, [loading, user, router]);

  if (loading || !user) return null;
  return <>{children}</>;
}
