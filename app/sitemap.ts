import type { MetadataRoute } from "next";
export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://github.com/vishweshpenkar06/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
