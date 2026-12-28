import "server-only";
import editionsJson from "@/data/editions.json";
import manifestsJson from "@/data/source-manifests.json";
import type { CanonicalPassage, CorpusSourceStatus, EditionRegistryEntry, SourceFile, SourceManifest } from "@/lib/types";
import { canDisplayEdition } from "@/lib/source-policy";
import { getSourceFiles } from "@/lib/data";

export type CompleteCorpusResult = {
  passages: CanonicalPassage[];
  statuses: CorpusSourceStatus[];
  generatedAt: string;
};

const editions = editionsJson as EditionRegistryEntry[];
const manifests = manifestsJson as SourceManifest[];

// Public text is pinned to reviewed digital source files. Network imports and
// fuzzy alignment belong in staging, never in the public reader.
function approvedSources() {
  const files = getSourceFiles();
  return editions.flatMap(edition => {
    const manifest = manifests.find(entry => entry.editionSlug === edition.slug);
    if (!canDisplayEdition(edition) || manifest?.acquisitionStatus !== "bundled_verified") return [];
    const file = files.find(source => source.edition.slug === edition.slug);
    if (!file) return [];
    const passages = file.passages.filter(p => p.review_status === "published");
    if (passages.length !== manifest.expectedStanzaCount) return [];
    return [{ ...file, edition, passages }];
  });
}

function combineSourceFiles(sourceFiles: SourceFile[]) {
  const map = new Map<string, CanonicalPassage>();
  for (const file of sourceFiles) {
    for (const passage of file.passages) {
      if (
        passage.review_status !== "published" ||
        !passage.canonical_slug ||
        passage.alignment_confidence === "uncertain" ||
        passage.alignment_relation === "uncertain"
      ) {
        continue;
      }
      const canonicalSlugs = passage.canonical_span?.length
        ? passage.canonical_span
        : [passage.canonical_slug];
      for (const canonicalSlug of canonicalSlugs) {
        const current = map.get(canonicalSlug) ?? {
          slug: canonicalSlug,
          internalReference: canonicalSlug.replace("passage-", "Passage "),
          section: passage.section,
          themes: [],
          editions: [],
        };
        // Keep themes anchored to one edition instead of unioning keyword matches
        // across every translation. This prevents theme pages from becoming so broad
        // that they stop being useful. Prefer Bellows when it is available; otherwise
        // keep the first reliable edition that created the canonical passage.
        if (
          file.edition.slug === "bellows-1923" ||
          current.themes.length === 0
        ) {
          current.themes = [...passage.themes];
        }
        const existingIndex = current.editions.findIndex(
          ({ edition }) => edition.slug === file.edition.slug,
        );
        if (existingIndex < 0) {
          current.editions.push({ edition: file.edition, passage });
        } else if (passage.alignment_relation === "many_to_one") {
          const existing = current.editions[existingIndex].passage;
          if (existing.alignment_relation === "many_to_one") {
            const numbers = [existing.source_stanza_number, passage.source_stanza_number]
              .flatMap((value) => value.split(/[–-]/))
              .map((value) => Number(value))
              .filter(Number.isFinite)
              .sort((left, right) => left - right);
            current.editions[existingIndex] = {
              edition: file.edition,
              passage: {
                ...existing,
                source_stanza_number: `${numbers[0]}–${numbers[numbers.length - 1]}`,
                text_lines: [...existing.text_lines, ...passage.text_lines],
                old_norse_lines: [
                  ...(existing.old_norse_lines ?? []),
                  ...(passage.old_norse_lines ?? []),
                ],
                footnotes: [...existing.footnotes, ...passage.footnotes],
                source_page: [...new Set([existing.source_page, passage.source_page].filter(Boolean))].join(', ') || null,
                themes: [...new Set([...existing.themes, ...passage.themes])],
              },
            };
          }
        }
        map.set(canonicalSlug, current);
      }
    }
  }
  const order = new Map(editions.map((edition, index) => [edition.slug, index]));
  for (const passage of map.values()) {
    passage.editions.sort(
      (left, right) => (order.get(left.edition.slug) ?? 999) - (order.get(right.edition.slug) ?? 999),
    );
  }
  return [...map.values()].sort((left, right) =>
    left.slug.localeCompare(right.slug, undefined, { numeric: true }),
  );
}


export async function getCompleteCorpus(_options?: { force?: boolean }): Promise<CompleteCorpusResult> {
  const loaded = approvedSources();
  const statuses: CorpusSourceStatus[] = editions.map(edition => {
    const file = loaded.find(source => source.edition.slug === edition.slug);
    const label = edition.translator ?? edition.editionTitle;
    if (file) return { editionSlug: edition.slug, label, state: "bundled", stanzaCount: file.passages.length, message: edition.sourceNotes ?? "Digital source checked and bundled." };
    return { editionSlug: edition.slug, label, state: !canDisplayEdition(edition) ? "excluded" : "unavailable", stanzaCount: 0, message: edition.sourceNotes ?? "Text not published." };
  });
  return { passages: combineSourceFiles(loaded), statuses, generatedAt: new Date().toISOString() };
}

export async function getCompletePassage(slug: string) {
  return (await getCompleteCorpus()).passages.find(passage => passage.slug === slug);
}

export async function getCompleteEditionSource(slug: string) {
  return approvedSources().find(file => file.edition.slug === slug) ?? null;
}
