import {
  createApi,
  fetchBaseQuery,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import url from "./baseUrl";
import type { ApiResponse } from "./types";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
  type AuthTokens,
} from "../../lib/authStorage";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: url,
  prepareHeaders: (headers) => {
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    headers.set("X-Time-Zone", Intl.DateTimeFormat().resolvedOptions().timeZone);
    return headers;
  },
});

// Each refresh token works once, so requests that fail together must share one refresh.
let refreshing: Promise<boolean> | null = null;

const refreshSession = async (api: BaseQueryApi): Promise<boolean> => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearTokens();
    return false;
  }

  // Own signal: the page that triggered this may unmount before it finishes.
  const result = await rawBaseQuery(
    { url: "/auth/refresh-tokens", method: "POST", body: { refreshToken } },
    { ...api, signal: new AbortController().signal },
    {}
  );

  if (result.data) {
    saveTokens((result.data as ApiResponse<{ tokens: AuthTokens }>).data.attributes.tokens);
    return true;
  }

  // Another tab already refreshed: its new tokens are in localStorage.
  const latest = getRefreshToken();
  if (latest && latest !== refreshToken) return true;

  // Log out only when the server rejected the token, not when it is unreachable or failing.
  const status = result.error?.status;
  if (typeof status === "number" && status >= 400 && status < 500 && status !== 429) clearTokens();
  return false;
};

const baseQueryWithRefresh: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  const sentToken = getAccessToken();
  const result = await rawBaseQuery(args, api, extraOptions);
  // No token was sent (login, forgot password...): a 401 is the real answer.
  if (result.error?.status !== 401 || !sentToken) return result;

  // The token may have been replaced while this request was running.
  if (getAccessToken() === sentToken) {
    refreshing ??= refreshSession(api).finally(() => {
      refreshing = null;
    });
    if (!(await refreshing)) return result;
  }
  return getAccessToken() ? rawBaseQuery(args, api, extraOptions) : result;
};

// Endpoints live in app/redux/fetures/<feature>/<feature>Api.ts
export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithRefresh,
  tagTypes: ["Profile", "Dashboard", "Users", "Videos", "Wallet", "SystemPrompt", "Content", "Notifications"],
  endpoints: () => ({}),
});
