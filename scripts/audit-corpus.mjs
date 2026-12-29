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
  "bellows-1923": { count: 165, notes: 61, digest: "7054b34e3b9f81a847aecaaa5d44233f2fa1f84ee3532c7b97de81d82b871ebb" },
  "bray-1908": { count: 164, notes: 0, digest: "b1d437e168f3e51472a7e7d1ec0a8d5cc955eb86ce5af76b6a4cab13a8cb6e8b" },
  "pettit-2023": { count: 164, notes: 255, bilingual: true, digest: "53a927f02220ed09dac59165a1a5bc95376c73ba3566a2180a3489fde4ccc65b" },
  "thorpe-1866": { count: 166, notes: 14, digest: "93dc453b91a26e25195417bf4a730a95dd3e93c12b121eb9048026dc96550f75" },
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
      const digest = checksum(source.passages.map(p => [p.source_stanza_number, p.text_lines, p.source_page, p.footnotes, ...(checks?.bilingual ? [p.old_norse_lines] : [])]));
      const notes = source.passages.reduce((sum, p) => sum + p.footnotes.length, 0);
      if (!checks || published !== checks.count || numbers.some((n, i) => n !== i + 1) ||
          covered.size !== 165 || (checks.bilingual && source.passages.some(p => !p.old_norse_source_reference || !p.old_norse_lines?.length || p.old_norse_lines.some(l => l.includes("�")))) || notes !== checks.notes || digest !== checks.digest ||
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
