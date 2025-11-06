// app/_components/AuthButtons.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignInWithGoogleButton() {
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    try {
      setLoading(true);
      // Docs: only provider (or idToken). No callbackURL here.
      await authClient.signIn.social({ provider: "google" });
      // Redirect happens via the OAuth flow; no manual push needed.
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  return (
    <button
      onClick={onLogin}
      disabled={loading}
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50"
    >
      {loading ? "Redirecting..." : "Log in with Google"}
    </button>
  );
}

export function SignOutButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onLogout = async () => {
    try {
      setLoading(true);
      // No callbackURL option; use onSuccess to redirect.
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/");       // go home after logout
            router.refresh();       // ensure UI/session re-sync
          },
        },
      });
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  return (
    <button
      onClick={onLogout}
      disabled={loading}
      className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg font-medium disabled:opacity-50"
    >
      {loading ? "Signing out..." : "Log out"}
    </button>
  );
}
