import { MetadataRoute } from "next";
import { COLUMN_ARTICLES } from "@/data/columns";
import { LIVE_REPORTS } from "@/data/liveReports";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date();

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/reserve`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/column`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...COLUMN_ARTICLES.map((article) => ({
      url: `${baseUrl}/column/${article.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: `${baseUrl}/live-report`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...LIVE_REPORTS.map((report) => ({
      url: `${baseUrl}/live-report/${report.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
