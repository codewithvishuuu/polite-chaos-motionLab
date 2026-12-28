import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/work",
    "/studio",
    "/stories",
    "/contact",
    ...projects.map((project) => `/work/${project.slug}`),
  ];

  return paths.map((path) => ({ url: `${siteUrl}${path}` }));
}
