import type { MetadataRoute } from "next";

import { getCompleteCorpus } from "@/lib/complete-corpus";
import { editionRegistry, getAllPassages, themeRegistry } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo";
import { starterGuides } from "@/lib/study-guides";

export const revalidate = 86_400;

// Google ignores sitemap priority and changeFrequency.  Keep lastModified tied
// to a real content release instead of replacing it with the current time on
// every request.
const CONTENT_RELEASE = new Date("2026-12-09T00:00:00.000Z");

const STUDY_RELEASE = new Date("2026-12-29T01:00:00.000Z");
const PRINT_COLLATION_RELEASE = new Date("2026-12-29T01:52:00.000Z");
const UPDATED_CORE_ROUTES = new Set(["/", "/havamal", "/havamal/overview", "/compare", "/quote-maker", "/methodology", "/translations", "/sources", "/free-editions", "/editions", "/havamal/old-norse"]);

const CORE_ROUTES = [
  "/",
  "/havamal",
  "/havamal/overview",
  "/havamal/old-norse",
  "/compare",
  "/quote-maker",
  "/themes",
  "/editions",
  "/translations",
  "/free-editions",
  "/study",
  "/sources",
  "/methodology",
  "/licensing",
  "/about",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let passages = getAllPassages();

  try {
    const corpus = await getCompleteCorpus();
    if (corpus.passages.length >= passages.length) passages = corpus.passages;
  } catch (error) {
    console.error("Complete corpus unavailable during sitemap generation:", error);
  }

  const passageSlugs = new Set(passages.map((passage) => passage.slug));
  const themeSlugs = new Set(passages.flatMap((passage) => passage.themes));
  const entries: MetadataRoute.Sitemap = [
    ...CORE_ROUTES.map((path) => ({
      url: absoluteUrl(path),
      lastModified: path === "/sources" || path === "/editions" ? PRINT_COLLATION_RELEASE : UPDATED_CORE_ROUTES.has(path) ? STUDY_RELEASE : CONTENT_RELEASE,
    })),
    ...passages.map((passage) => ({
      url: absoluteUrl(`/havamal/stanza/${passage.slug}`),
      lastModified: PRINT_COLLATION_RELEASE,
    })),
    ...themeRegistry
      .filter((theme) => themeSlugs.has(theme.slug))
      .map((theme) => ({
        url: absoluteUrl(`/themes/${theme.slug}`),
        lastModified: CONTENT_RELEASE,
      })),
    ...editionRegistry
      .filter(
        (edition) =>
          edition.enabled ||
          edition.licenseStatus === "permission_required",
      )
      .map((edition) => ({
        url: absoluteUrl(`/editions/${edition.slug}`),
        lastModified: ["bellows-1923", "thorpe-1866"].includes(edition.slug) ? PRINT_COLLATION_RELEASE : ["bugge-1867", "bray-1908", "pettit-2023"].includes(edition.slug) ? STUDY_RELEASE : CONTENT_RELEASE,
      })),
    ...starterGuides
      .filter((guide) => guide.passageSlugs.some((slug) => passageSlugs.has(slug)))
      .map((guide) => ({
        url: absoluteUrl(`/study/${guide.slug}`),
        lastModified: CONTENT_RELEASE,
      })),
  ];

  return Array.from(new Map(entries.map((entry) => [entry.url, entry])).values());
}
