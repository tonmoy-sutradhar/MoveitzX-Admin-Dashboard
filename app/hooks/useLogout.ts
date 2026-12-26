"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { clearTokens, getRefreshToken } from "../lib/authStorage";
import { useLogoutMutation } from "../redux/fetures/auth/authApi";

export const useLogout = () => {
  const router = useRouter();
  const [logout] = useLogoutMutation();

  return useCallback(async () => {
    const refreshToken = getRefreshToken();
    // Sign out on this device even if the server call fails.
    if (refreshToken) await logout({ refreshToken });
    clearTokens();
    router.replace("/login");
  }, [logout, router]);
};
