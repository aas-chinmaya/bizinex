
import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL;

export default function sitemap(): MetadataRoute.Sitemap {
  if (!BASE_URL) {
    return [];
  }

  const publicPages = [
    "",
    "/about",
    "/features",
    "/pricing",
    "/contact",
    "/login",
    "/register",
  ];

  return publicPages.map((page) => ({
    url: `${BASE_URL}${page}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: page === "" ? 1 : 0.7,
  }));
}
