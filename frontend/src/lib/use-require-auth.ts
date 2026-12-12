"use client";

import { useEffect, useState } from "react";

import { api } from "@/api/client";
import { clearSessionToken, getSessionToken } from "@/lib/api";
import { useNavigate } from "@/lib/navigate";

export type AuthStatus = "checking" | "authenticated";

/**
 * Guards every page that is not sign-in or sign-up (AC-009). Before a page
 * renders any shelf or book data it must have a session confirmed by the
 * server: a stored token is not enough by itself, since it may have expired,
 * been revoked by sign-out, or never been valid (AC-010, NFR-003).
 *
 * Call it at the top of a screen and render nothing but the guard while the
 * status is "checking" -- the screen's own data only once it reports
 * "authenticated". Any failure (no token, a rejected GET /auth/me) clears the
 * stored token and redirects to sign-in before anything else renders.
 */
export function useRequireAuth(): AuthStatus {
  const navigate = useNavigate();
  const [status, setStatus] = useState<AuthStatus>("checking");

  useEffect(() => {
    let cancelled = false;

    async function check() {
      if (!getSessionToken()) {
        navigate("sign-in");
        return;
      }
      const { data, error } = await api.GET("/auth/me");
      if (cancelled) return;
      if (error || !data) {
        clearSessionToken();
        navigate("sign-in");
        return;
      }
      setStatus("authenticated");
    }

    void check();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return status;
}
