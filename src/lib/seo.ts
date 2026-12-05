/**
 * Central SEO helpers. When Leatha moves to a custom domain, change SITE_URL here
 * (and the Sitemap/Host lines in public/robots.txt and the URLs in public/sitemap.xml).
 */
export const SITE_URL = "https://leatha.fredrickakampa-22f.workers.dev";
export const SITE_NAME = "Leatha";
export const DEFAULT_DESCRIPTION =
  "Find verified teachers, study from shared notes and past papers, and sharpen your skills in the Arena. Built for learners and schools in East Africa.";
export const OG_IMAGE = `${SITE_URL}/og-image.png`;

interface PageHeadInput {
  title: string;
  description?: string;
  /** Path such as "/find-teachers". Used for the canonical URL and og:url. */
  path: string;
  /** Keep private/utility pages out of Google. */
  noindex?: boolean;
}

export function pageHead({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  noindex,
}: PageHeadInput) {
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  const full = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: full },
      { name: "twitter:description", content: description },
      ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: noindex ? [] : [{ rel: "canonical", href: url }],
  };
}
