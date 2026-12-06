"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { auth } from "@/lib/firebase";

let anonymousSignInPromise: Promise<unknown> | null = null;

function ensureAnonymousSignIn() {
  if (!anonymousSignInPromise) {
    anonymousSignInPromise = signInAnonymously(auth).catch((error) => {
      anonymousSignInPromise = null;
      throw error;
    });
  }

  return anonymousSignInPromise;
}

export function useAnonymousAuth() {
  const [currentUid, setCurrentUid] = useState("");
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    // Firebase first reports "no user" while the (anonymous) sign-in is still running,
    // so "ready" only becomes true once we actually have a uid.
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUid(user?.uid ?? "");
      setAuthReady(Boolean(user));
      if (user) setAuthError(false);
    });

    if (!auth.currentUser) {
      ensureAnonymousSignIn().catch((error) => {
        console.error("Anonymous sign-in failed:", error);
        setAuthError(true);
      });
    }

    return () => unsubscribe();
  }, []);

  return { currentUid, authReady, authError };
}
