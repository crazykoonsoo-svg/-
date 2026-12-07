// Existing health and home-care posts remain readable at their original URLs.
const excludedPostSlugs = new Set([
  "senior-cat-hyperthyroidism-eating-more-weight-loss",
  "cat-tooth-resorption-chewing-signs",
  "cat-chronic-kidney-disease-weight-appetite-water-log",
  "cat-lower-urinary-tract-disease-litter-box-signs",
  "senior-dog-heart-disease-sleeping-respiratory-rate",
  "dog-pancreatitis-vomiting-appetite-log",
  "dog-diabetes-water-intake-urination-log",
  "dog-periodontal-disease-eating-and-chewing-signs",
  "dog-otitis-externa-ear-odor-head-shaking",
  "dog-patellar-luxation-hind-leg-walk-observation",
  "dog-allergy-signs-skin-ear-diet-history",
  "dog-vaccination-records-personalized-plan",
  "dog-skin-changes-history-before-diagnosis",
  "dog-paw-licking-observation-vet-signs",
  "dog-cough-respiratory-signs-grooming-visit",
  "winter-dog-walk-adjustment-stop-signals",
]);

export function isPostIndexable(slug: string): boolean {
  return !excludedPostSlugs.has(slug);
}

export const POST_READ_CACHE_TAG = "blog-posts";

export function indexablePostUrl(site: string, slug: string, canonical?: string | null): string | undefined {
  if (!slug || !isPostIndexable(slug) || slug === "." || slug === ".." || /[/\\]/.test(slug)) return;
  const url = new URL(`/blog/${encodeURIComponent(slug)}`, site);
  if (canonical?.trim()) {
    try {
      const target = new URL(canonical, site);
      if (target.origin !== url.origin || target.search || target.hash ||
          decodeURIComponent(target.pathname.replace(/\/$/, "")) !== decodeURIComponent(url.pathname)) return;
    } catch {
      return;
    }
  }
  return url.href;
}
