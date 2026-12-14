export const revalidate = 60;

import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { SITE_URL } from "@/lib/seo";
import { indexablePostUrl } from "@/lib/post-indexing";

function validDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    ...posts.flatMap((post) => {
      const url = indexablePostUrl(SITE_URL, post.slug, post.canonicalUrl);
      return url ? [{
        url,
        lastModified: validDate(post.updatedAt) ?? validDate(post.publishedAt),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }] : [];
    }),
  ];
}
