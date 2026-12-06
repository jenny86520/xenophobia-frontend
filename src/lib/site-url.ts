/** Local development's address, used when SITE_URL is unset. */
export const LOCAL_SITE_URL = "http://localhost:3000";

/**
 * The site's public address (spec container-deployment 前台知道網站的正式網址): the base of every link
 * preview's absolute URL. Read at request time from SITE_URL (deploy sets it to https://<SITE_DOMAIN>),
 * without a trailing slash; unset or blank = local development.
 */
export function siteUrl(env: Record<string, string | undefined> = process.env): string {
  const value = env.SITE_URL?.trim();
  return value ? value.replace(/\/+$/, "") : LOCAL_SITE_URL;
}
