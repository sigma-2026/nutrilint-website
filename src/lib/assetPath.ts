/**
 * Prefix a public static asset or root-relative route with Vite's configured `base`
 * so the site works both at a root domain (`/`) and on a GitHub Pages project subpath
 * (e.g. `/nutrilint-website/`).
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, "");
  return `${normalizedBase}${cleanPath}`;
}
