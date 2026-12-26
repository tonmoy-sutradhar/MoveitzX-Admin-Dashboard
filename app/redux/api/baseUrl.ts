// Set NEXT_PUBLIC_API_URL in .env.local (or on the host) to use another server.
const url = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:7700/api/v1").replace(/\/+$/, "");

/** Uploaded files come back as paths ("/uploads/..."); they live on the server root, not under /api/v1. */
export const serverUrl = url.replace(/\/api\/v1$/, "");

export const fileUrl = (path?: string | null): string | null => {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${serverUrl}${path.startsWith("/") ? "" : "/"}${path}`;
};

/** Profile photo URL, or null for the server's placeholder image (the UI shows initials instead). */
export const photoUrl = (path?: string | null): string | null =>
  !path || path.endsWith("/uploads/users/user.png") ? null : fileUrl(path);

export default url;
