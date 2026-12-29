import Link from "next/link";
import manifests from "@/data/source-manifests.json";
import { editionRegistry } from "@/lib/data";
import { getCompleteCorpus, getCompleteEditionSource } from "@/lib/complete-corpus";
import type { SourceManifest } from "@/lib/types";
import { createMetadata } from "@/lib/seo";
export const metadata = createMetadata({
  title: "Hávamál Text Sources",
  description: "Review the named editions, source providers, publication details, licenses, and text availability used by The Hávamál Archive.",
  path: "/sources",
  index: true,
});


export const revalidate = 43_200;

const verificationLabels: Record<SourceManifest["acquisitionStatus"], string> = {
  bundled_verified: "Complete named digital text",
  bundled_partial: "Reviewed sample; complete registered source used when available",
  ready_to_fetch: "Registered public-domain source",
  manual_review_required: "Withheld pending edition verification",
  metadata_only: "Bibliographic record only",
};

export default async function Page() {
  await getCompleteCorpus();
  const sourceManifests = manifests as SourceManifest[];
  const sourceFiles = await Promise.all(
    editionRegistry.map((edition) => getCompleteEditionSource(edition.slug)),
  );
  const stanzaCounts = new Map(
    editionRegistry.map((edition, index) => [
      edition.slug,
      sourceFiles[index]?.passages.length ?? 0,
    ]),
  );

  return (
    <div className="page-shell">
      <header className="page-heading">
        <div>
          <div className="section-kicker">Sources</div>
          <h1>Text sources and editions</h1>
        </div>
        <p>
          The sources below identify the printing or digital transcription used for each edition. Text is published only when the edition and transcription are established.
        </p>
      </header>

      <div className="source-table" role="region" aria-label="Edition sources" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Edition</th>
              <th>Text on the archive</th>
              <th>Verification</th>
              <th>License</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {editionRegistry.map((edition) => {
              const manifest = sourceManifests.find(
                (entry) => entry.editionSlug === edition.slug,
              );
              const stanzaCount = stanzaCounts.get(edition.slug) ?? 0;

              return (
                <tr key={edition.slug}>
                  <td>
                    <Link href={`/editions/${edition.slug}`}>
                      {edition.translator || edition.editor}: {edition.editionTitle}
                    </Link>
                    <small>{edition.publicationYear}</small>
                  </td>
                  <td>{stanzaCount ? `${stanzaCount} stanzas${edition.language === "Old Norse" ? " (Old Norse)" : edition.slug === "bray-1908" || edition.slug === "pettit-2023" ? " (both languages)" : ""}` : "Not included"}</td>
                  <td>
                    {manifest
                      ? edition.slug === "pettit-2023" && stanzaCount ? "Publisher HTML checked against publisher PDF (both languages)" : edition.slug === "bray-1908" && stanzaCount ? "English, Old Norse and printed notes collated with 1908 scan; historical introduction included." : edition.slug === "bugge-1867" && stanzaCount ? "Digital text compared line-by-line with two 1867 scans; full typographic and apparatus review pending." : edition.slug === "bellows-1923" && stanzaCount ? "1923 printed text, notes and introduction collated; missing note readings restored." : edition.slug === "thorpe-1866" && stanzaCount ? "1906 reprint compared with 1866; first-print page references, notes and selected variants are separate." : verificationLabels[manifest.acquisitionStatus]
                      : "Edition overview"}
                  </td>
                  <td>{edition.licenseName}</td>
                  <td>
                    <a href={manifest?.verificationUrl || edition.sourceLocation}>
                      Open source ↗
                    </a>
                    {edition.slug === "bellows-1923" ? <small><a href="https://www.gutenberg.org/ebooks/73533">Digital transcription (Gutenberg)</a></small> : null}
                    {edition.slug === "thorpe-1866" ? <small><a href="https://www.gutenberg.org/ebooks/14726">1906 reprint (Gutenberg)</a></small> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="manuscript-note">
        <h2>Manuscript and edited Old Norse</h2>
        <p>The main surviving medieval witness to Hávamál is the Codex Regius of the Poetic Edda (GKS 2365 4to). The archive presents Bugge’s manuscript-based 1867 edition, Bray’s 1908 edited Old Norse and Pettit’s modern normalized text. Each is kept distinct from the manuscript itself.</p>
        <p><Link href="/havamal/old-norse">Read and compare the Old Norse editions →</Link></p>
        <p><a href="https://handrit.is/manuscript/view/is/GKS04-2365/0#mode/2up">Codex Regius manuscript facsimile (Handrit.is)</a></p>
        <p><a href="https://eae.ku.dk/q?p=eae">Electronic edition of the Eddic poems (University of Copenhagen)</a></p>
      </section>
      <section className="manuscript-notice">
        <div className="section-kicker">Why editions stay separate</div>
        <p>
          Translators sometimes number, divide, or arrange the poem differently. The
          archive keeps those differences visible rather than quietly rewriting one text
          to match another.
        </p>
        <Link href="/methodology">Read how the texts are compared →</Link>
      </section>
    </div>
  );
}
