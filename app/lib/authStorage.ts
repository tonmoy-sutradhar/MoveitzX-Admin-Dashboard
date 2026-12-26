// The only place that reads / writes the login tokens.
export interface AuthTokens {
  access: { token: string; expires: string };
  refresh: { token: string; expires: string };
}

const ACCESS_KEY = "token";
const REFRESH_KEY = "refreshToken";
const RESET_KEY = "resetToken"; // password reset flow, this tab only
const CHANGE_EVENT = "auth-change";

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

export const saveTokens = (tokens: AuthTokens) => {
  localStorage.setItem(ACCESS_KEY, tokens.access.token);
  localStorage.setItem(REFRESH_KEY, tokens.refresh.token);
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

export const clearTokens = () => {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

/** Fires on login / logout in this tab and in other tabs. */
export const subscribeToAuth = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

export const getResetToken = () => sessionStorage.getItem(RESET_KEY);
export const saveResetToken = (token: string) => sessionStorage.setItem(RESET_KEY, token);
export const clearResetToken = () => sessionStorage.removeItem(RESET_KEY);
