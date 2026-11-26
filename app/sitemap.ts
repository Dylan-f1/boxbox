import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE.url, lastModified: "2026-11-26", changeFrequency: "monthly", priority: 1 }];
}
