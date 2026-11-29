import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Note: `export const dynamic = "force-static"` is injected only during
// `pnpm build:static` — it conflicts with `cacheComponents` on the Vercel build.

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
