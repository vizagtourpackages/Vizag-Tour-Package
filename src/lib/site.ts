/** Canonical public URL (no trailing slash). Set NEXT_PUBLIC_SITE_URL in the hosting environment to override. */
// NEXT_PUBLIC_SITE_URL wins; otherwise the production domain Vercel serves the site on; otherwise the planned domain.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "https://vizagtourpackages.com")).replace(/\/$/, "");

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
