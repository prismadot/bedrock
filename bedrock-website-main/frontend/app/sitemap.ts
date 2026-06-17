import { MetadataRoute } from "next";
import { sanityFetch } from "@/sanity/lib/live";
import { sitemapData } from "@/sanity/lib/queries";
import { headers } from "next/headers";
import {
  getContentUrl,
  type ContentType,
} from "@/app/utils/content-type-helper";

/**
 * This file creates a sitemap (sitemap.xml) for the application. Learn more about sitemaps in Next.js here: https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 * Be sure to update the `changeFrequency` and `priority` values to match your application's content.
 */

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allResourcesAndPages = await sanityFetch({
    query: sitemapData,
  });
  const headersList = await headers();
  const sitemap: MetadataRoute.Sitemap = [];
  const host = headersList.get("host") as string;
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  sitemap.push({
    url: baseUrl,
    lastModified: new Date(),
    priority: 1,
    changeFrequency: "monthly",
  });

  if (allResourcesAndPages != null && allResourcesAndPages.data.length != 0) {
    let priority: number;
    let changeFrequency:
      | "monthly"
      | "always"
      | "hourly"
      | "daily"
      | "weekly"
      | "yearly"
      | "never"
      | undefined;
    let url: string;

    for (const p of allResourcesAndPages.data) {
      switch (p._type) {
        case "page":
          priority = 0.8;
          changeFrequency = "monthly";
          url = `${baseUrl}/${p.slug}`;
          break;
        case "article":
        case "collateral":
        case "caseStudy":
        case "whitepaper":
        case "ebook":
        case "webinar":
        case "event":
          priority = 0.5;
          changeFrequency = "never";
          const path = getContentUrl(
            p._type as ContentType,
            p.slug,
            p.articleType
          );
          url = `${baseUrl}${path}`;
          break;
        default:
          continue;
      }
      sitemap.push({
        lastModified: p._updatedAt || new Date(),
        priority,
        changeFrequency,
        url,
      });
    }
  }

  return sitemap;
}
