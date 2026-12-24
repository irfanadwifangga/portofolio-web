/**
 * Single source of truth for anything that names the site.
 *
 * The previous domain was written out in three unrelated files and they drifted
 * the moment it changed. Metadata, sitemap, robots, the social cards and the
 * contact form's spam check all read from here.
 *
 * Translated text lives in the dictionaries; only values that read the same in
 * every language stay here.
 */

/**
 * The address that serves the site. The bare domain redirects here, and a
 * canonical, hreflang or sitemap URL must not point at a redirect.
 */
export const SITE_URL = "https://www.irfana.tech";

export const SITE_NAME = "Irfana Dwi Fangga";

/** Bare host, for display. Derived so it can never disagree with SITE_URL. */
export const SITE_HOST = new URL(SITE_URL).host.replace(/^www\./, "");

export const SITE_LOCATION = "Jakarta Barat, Indonesia";

export const CONTACT_EMAIL = "hello@irfana.tech";

/** Served from public/. */
export const CV_PATH = "/Irfana-Dwi-Fangga-CV.pdf";

/** The same person elsewhere. Also the `sameAs` links in the structured data. */
export const PROFILES = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/irfanadwifangga" },
  { label: "GitHub", href: "https://github.com/irfanadwifangga" }
];
