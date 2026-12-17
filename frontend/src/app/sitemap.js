import { buildAbsoluteUrl, PUBLIC_SITEMAP_ROUTES } from "@/lib/seo";

const SITEMAP_LAST_MODIFIED = "2026-12-17";

export default function sitemap() {
  return PUBLIC_SITEMAP_ROUTES.map((route) => ({
    url: buildAbsoluteUrl(route.path),
    lastModified: SITEMAP_LAST_MODIFIED,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
