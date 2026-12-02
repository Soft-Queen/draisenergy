import type { MetadataRoute } from "next";
import { capabilities } from "@/content/capabilities";
import { industries } from "@/content/industries";
import { products } from "@/content/products";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

// Note: `export const dynamic = "force-static"` is injected only during
// `pnpm build:static` — it conflicts with `cacheComponents` on the Vercel build.

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/company",
    "/company/hsseq",
    "/company/certifications",
    "/company/partners",
    "/industries",
    "/capabilities",
    "/products",
    "/projects",
    "/resources",
    "/contact",
    "/request-a-quote",
    "/privacy",
    "/image-credits",
  ];

  const dynamic = [
    ...industries.map((item) => `/industries/${item.slug}`),
    ...capabilities.map((item) => `/capabilities/${item.slug}`),
    ...products.map((item) => `/products/${item.slug}`),
    ...projects.map((item) => `/projects/${item.slug}`),
  ];

  return [...staticRoutes, ...dynamic].map((path) => ({
    url: `${site.url}${path}`,
    lastModified: "2026-11-20",
  }));
}
