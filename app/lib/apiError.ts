/** Turns any RTK Query error into a message that can be shown to the admin. */
export const getErrorMessage = (error: unknown, fallback = "Something went wrong. Please try again."): string => {
  if (typeof error !== "object" || error === null) return fallback;
  if ("status" in error && error.status === "FETCH_ERROR") {
    return "Can't reach the server. Check your connection and try again.";
  }
  if ("data" in error && typeof error.data === "object" && error.data !== null && "message" in error.data) {
    const { message } = error.data;
    if (typeof message === "string" && message) return message;
  }
  return fallback;
};
