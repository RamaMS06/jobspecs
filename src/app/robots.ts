import type { MetadataRoute } from "next";

// Crawling job pages would use up the job source's request limit.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/jobs" } };
}
