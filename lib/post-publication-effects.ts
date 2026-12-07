import { revalidatePath, revalidateTag } from "next/cache";
import { indexablePostUrl, POST_READ_CACHE_TAG } from "./post-indexing";

const origin = "https://www.evaw-pet-grooming.com";
const host = new URL(origin).hostname;
const key = "0afcb9bd7f10134e2e9124b29fd5850f";
const keyLocation = `${origin}/${key}.txt`;

type SavedPost = {
  slug: string;
  status: string;
  canonical_url?: string | null;
};

export async function updatePublicPostCaches(before?: SavedPost | null, after?: SavedPost | null) {
  const published = [before, after].filter((post): post is SavedPost => post?.status === "published");
  if (!published.length) return;

  revalidateTag(POST_READ_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/rss.xml");
  revalidatePath("/sitemap.xml");
  for (const slug of Array.from(new Set(published.map((post) => post.slug)))) {
    revalidatePath(`/blog/${slug}`);
  }

  if (process.env.VERCEL_ENV !== "production") return;
  const urls = published.map((post) => indexablePostUrl(origin, post.slug, post.canonical_url));
  const urlList = Array.from(new Set(urls.filter((url): url is string => Boolean(url))));
  if (!urlList.length) return;

  // A search engine outage must not cause the CMS to report that a saved post failed.
  try {
    const response = await fetch("https://searchadvisor.naver.com/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation, urlList }),
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (response.status === 200 || response.status === 202) {
      console.info(`[IndexNow] HTTP ${response.status}`, urlList);
    } else {
      console.warn(`[IndexNow] HTTP ${response.status}`, urlList);
    }
  } catch (error) {
    console.warn("[IndexNow] Request failed", urlList, error);
  }
}
