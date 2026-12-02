import type { MetadataRoute } from "next";
import { categories, projects } from "@/data/projects";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projets/",
    "/a-propos/",
    "/contact/",
    ...categories.map((c) => `/categories/${c.slug}/`),
    ...projects.map((p) => `/projets/${p.slug}/`),
  ];
  return paths.map((p) => ({ url: new URL(p, site.url).toString() }));
}
