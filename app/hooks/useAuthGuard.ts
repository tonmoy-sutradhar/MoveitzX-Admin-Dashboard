"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken, subscribeToAuth } from "../lib/authStorage";

const isLoggedIn = () => Boolean(getAccessToken());
const unknownOnServer = () => null;

/** Sends visitors without a session to /login. True only when the page may be shown. */
export const useAuthGuard = (): boolean => {
  const router = useRouter();
  const loggedIn = useSyncExternalStore<boolean | null>(subscribeToAuth, isLoggedIn, unknownOnServer);

  useEffect(() => {
    if (loggedIn === false) router.replace("/login");
  }, [loggedIn, router]);

  return loggedIn === true;
};
