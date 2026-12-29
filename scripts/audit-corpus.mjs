import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { validateSourceFile, checksum } from "./source-utils.mjs";

const root = process.cwd();
const manifests = JSON.parse(await readFile(path.join(root, "data/source-manifests.json"), "utf8"));
const locations = [
  { state: "published", directory: path.join(root, "data", "sources") },
  { state: "staging", directory: path.join(root, "data", "source-staging") },
];
let failed = false;
const seenVerified = new Set();
const sourceChecks = {
  "bellows-1923": { count: 165, notes: 61, commentaryDigest: "e43b4f6c344e94a0ecae08b90e1efc994f2f75e3a18d61545a511dfab6715c80", firstPrintDigest: "94cb1f4a40751388c7b163eb7e9bc81c40c7e1f49a621ace006af170cbec3c6c", digest: "d2df790d0f4e94f07167a08b84af99f0b2915915a325e480cd9757f9174cdf2a" },
  "bray-1908": { count: 164, notes: 47, bilingual: true, commentaryDigest: "10bf45005fb8d5c3fc40f6a92f04f40491b31934ea8685e17d55f71906caf8a6", digest: "1ba602756bf7f34f05870b55df147bb27c52d3e733e676248eb8dfae388b90ec" },
  "bugge-1867": { count: 164, notes: 0, markedExpansions: true, digest: "2a9691e289af88cdede48bc1e67a4df1f7be3f05cf9fc1f3c9eb751cc291d2d2" },
  "pettit-2023": { count: 164, notes: 255, bilingual: true, digest: "53a927f02220ed09dac59165a1a5bc95376c73ba3566a2180a3489fde4ccc65b" },
  "thorpe-1866": { count: 166, notes: 14, firstPrintDigest: "4a92ab04069be52c6eb30549063c82911ed8bf6c435bbabf94c4bda15d916cc5", digest: "93dc453b91a26e25195417bf4a730a95dd3e93c12b121eb9048026dc96550f75" },
};
console.log("State      Edition                 records  public  expected  alignment review");
console.log("─────────  ──────────────────────  ───────  ──────  ────────  ────────────────");
for (const location of locations) {
  if (!existsSync(location.directory)) continue;
  const files = (await readdir(location.directory)).filter((name) => name.endsWith(".json")).sort();
  for (const filename of files) {
    const source = JSON.parse(await readFile(path.join(location.directory, filename), "utf8"));
    const manifest = manifests.find((entry) => entry.editionSlug === source.edition.slug);
    const report = validateSourceFile(source, { filename: `${location.state}/${filename}` });
    const published = source.passages.filter((passage) => passage.review_status === "published").length;
    const uncertain = source.passages.filter((passage) => !passage.alignment_confidence || passage.alignment_confidence === "uncertain").length;
    console.log(`${location.state.padEnd(10)} ${source.edition.slug.padEnd(23)} ${String(source.passages.length).padStart(7)}  ${String(published).padStart(6)}  ${String(manifest?.expectedStanzaCount ?? "—").padStart(8)}  ${String(uncertain).padStart(16)}`);
    if (!report.valid) failed = true;
    if (location.state === "published" && manifest?.acquisitionStatus === "bundled_verified") {
      seenVerified.add(source.edition.slug);
      const checks = sourceChecks[source.edition.slug];
      const numbers = source.passages.map(p => Number(p.source_stanza_number));
      const covered = new Set(source.passages.flatMap(p => p.canonical_span ?? [p.canonical_slug]));
      const digest = checksum(source.passages.map(p => [p.source_stanza_number, p.text_lines, p.source_page, p.footnotes, ...(checks?.bilingual ? [p.old_norse_lines] : []), ...(checks?.markedExpansions ? [p.text_italic_spans] : [])]));
      const notes = source.passages.reduce((sum, p) => sum + p.footnotes.length, 0);
      if (!checks || published !== checks.count || numbers.some((n, i) => n !== i + 1) ||
          covered.size !== 165 || (checks.firstPrintDigest && (source.passages.some(p => !p.first_print?.reference || !p.first_print?.page || p.first_print?.year !== source.edition.publicationYear) || checksum(source.passages.map(p => p.first_print)) !== checks.firstPrintDigest)) || (checks.commentaryDigest && checksum(source.editorial_commentary) !== checks.commentaryDigest) || (checks.markedExpansions && source.passages.some(p => !Array.isArray(p.text_italic_spans) || p.text_italic_spans.length !== p.text_lines.length || p.text_italic_spans.some((spans, i) => spans.some(([a, b], j) => a < 0 || b <= a || b > p.text_lines[i].length || (j > 0 && a < spans[j-1][1]))))) || (checks.bilingual && source.passages.some(p => !p.old_norse_source_reference || !p.old_norse_lines?.length || p.old_norse_lines.some(l => l.includes("�")))) || notes !== checks.notes || digest !== checks.digest ||
          source.passages.some(p => !p.source_page || !p.text_lines.length || p.alignment_confidence === "uncertain")) {
        console.error("Source integrity check failed for " + source.edition.slug);
        failed = true;
      } else console.log("  Text, numbering, page references, notes, checksum and canonical coverage: PASS");
    }
    if (manifest?.expectedStanzaCount && source.passages.length !== manifest.expectedStanzaCount && manifest.acquisitionStatus !== "bundled_partial") failed = true;
  }
}
for (const manifest of manifests) {
  if (manifest.acquisitionStatus === "bundled_verified" && !seenVerified.has(manifest.editionSlug)) {
    console.error("Missing verified source: " + manifest.editionSlug);
    failed = true;
  }
}
if (failed) process.exitCode = 1;
