/** Where to send the user after signing in, carried as `/auth?next=/checkout`. */

/** Login URL that returns to `path` afterwards. */
export const loginUrl = (path: string) => `/auth?next=${encodeURIComponent(path)}`;

/**
 * The `next` target from the current URL, if it's a safe same-site path; otherwise `fallback`.
 * Rejects absolute / protocol-relative URLs ("https://…", "//evil.com", "/\evil.com") so the
 * parameter can't be used to bounce users to another site.
 */
export function nextPath(fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (next === "/auth" || next.startsWith("/auth?")) return fallback;
  return next;
}
