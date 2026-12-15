const DEFAULT_SITE_NAME = "FitCore Fitness";
const DEFAULT_OG_IMAGE = "/images/hero-fitness.jpg";
const DEFAULT_OG_ALT = "Athletes training inside a modern FitCore Fitness studio";

export const PUBLIC_SITEMAP_ROUTES = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/programs", changeFrequency: "weekly", priority: 0.9 },
  { path: "/locations", changeFrequency: "monthly", priority: 0.8 },
  { path: "/trainers", changeFrequency: "weekly", priority: 0.8 },
  { path: "/booking", changeFrequency: "daily", priority: 0.9 },
  { path: "/memberships", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
];

export function getSiteUrl() {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");

  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      return null;
    }
  }

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return "http://localhost:3002";
}

export function getMetadataBase() {
  const siteUrl = getSiteUrl();
  return siteUrl ? new URL(siteUrl) : undefined;
}

export function buildAbsoluteUrl(routePath = "/") {
  const siteUrl = getSiteUrl();
  const normalizedPath = routePath.startsWith("/") ? routePath : `/${routePath}`;
  if (!siteUrl) return normalizedPath;
  return normalizedPath === "/" ? `${siteUrl}/` : `${siteUrl}${normalizedPath}`;
}

export function buildPageMetadata({
  title,
  absoluteTitle,
  description,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_OG_ALT,
  robots,
}) {
  const siteUrl = getSiteUrl();
  const resolvedTitle = absoluteTitle || title;
  const fullOpenGraphTitle = absoluteTitle
    ? absoluteTitle
    : `${title} | ${DEFAULT_SITE_NAME}`;

  return {
    ...(absoluteTitle
      ? { title: { absolute: absoluteTitle } }
      : title
        ? { title }
        : {}),
    description,
    ...(siteUrl && !robots
      ? {
          alternates: {
            canonical: path,
          },
        }
      : {}),
    ...(robots ? { robots } : {}),
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: DEFAULT_SITE_NAME,
      title: fullOpenGraphTitle,
      description,
      ...(siteUrl ? { url: buildAbsoluteUrl(path) } : {}),
      images: [
        {
          url: image,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullOpenGraphTitle,
      description,
      images: [image],
    },
    metadataBase: getMetadataBase(),
    ...(resolvedTitle ? {} : {}),
  };
}
