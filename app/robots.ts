import type { MetadataRoute } from "next";

// The admin panel's address is deliberately not mentioned here: listing it would reveal it.
export default function robots(): MetadataRoute.Robots {
  const url = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  if (process.env.SITE_INDEXABLE !== "true") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/dev-media/"] }, sitemap: `${url}/sitemap.xml` };
}
