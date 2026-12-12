"use client";

import { useEffect } from "react";

import { useNavigate } from "@/lib/navigate";
import { useRequireAuth } from "@/lib/use-require-auth";

// The app opens on its first screen. A static export has no server to
// redirect with, so the browser does it. Signed-out visitors are sent to
// sign-in by useRequireAuth (AC-009); a confirmed session goes on to shelves.
export default function Page() {
  const navigate = useNavigate();
  const status = useRequireAuth();

  useEffect(() => {
    if (status === "authenticated") navigate("shelves");
  }, [status, navigate]);

  return null;
}
