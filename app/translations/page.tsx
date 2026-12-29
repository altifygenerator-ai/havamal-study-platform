import Link from "next/link";

import { editionRegistry } from "@/lib/data";
import { getCompleteCorpus, getCompleteEditionSource } from "@/lib/complete-corpus";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Hávamál Translations: Bellows, Thorpe, Bray & More",
  description:
    "Compare major English Hávamál translations by publication year, language, availability, and source, with links to editions you can read in the archive.",
  path: "/translations",
  index: true,
});

const readingNotes: Record<string, string> = {
  "bellows-1923":
    "A public-domain English translation published in 1923. The archive uses Bellows as its internal comparison anchor while preserving every edition’s own printed numbering.",
  "thorpe-1866":
    "Thorpe’s 1866 translation, presented here from the 1906 reprint. His stanza divisions differ in places from other editions.",
  "bray-1908":
    "Bray’s 1908 English translation and facing Old Norse. Her printed notes and original introduction are included.",
  "bugge-1867": "Bugge’s manuscript-based Old Norse text from 1867, with expanded abbreviations marked in italics. It is not an English translation.",
  "hollander-1928":
    "The original 1928 English translation. The archive is awaiting a verified copy of that printing, not Hollander’s later revised text.",
  "pettit-2023":
    "A modern dual-language English and Old Norse edition released under CC BY-NC 4.0. All 164 stanzas are available side by side, with the editor’s stanza notes and links to the publisher (noncommercial use only).",
  "crawford-permission-pending":
    "A modern copyrighted English translation. The archive provides bibliographic information and an official source link but does not reproduce the text.",
};

function availabilityText(
  edition: (typeof editionRegistry)[number],
  stanzaCount: number,
) {
  if (stanzaCount > 0) return `Read in the archive · ${stanzaCount} stanzas${edition.language === "Old Norse" ? " (Old Norse)" : ""}`;
  if (edition.slug === "pettit-2023") return "Read at the publisher (noncommercial license)";
  if (edition.licenseStatus === "permission_required") return "Edition information";
  if (edition.enabled && edition.fullTextDisplayAllowed) return "Pending source verification";
  return "Edition information";
}

export const revalidate = 43_200;

export default async function Page() {
  await getCompleteCorpus();
  const sources = await Promise.all(
    editionRegistry.map((edition) => getCompleteEditionSource(edition.slug)),
  );
  const stanzaCounts = new Map(
    editionRegistry.map((edition, index) => [
      edition.slug,
      sources[index]?.passages.length ?? 0,
    ]),
  );

  return (
    <div className="page-shell">
      <header className="page-heading">
        <div>
          <div className="section-kicker">Choosing an edition</div>
          <h1>Hávamál translations</h1>
        </div>
        <p>
          The wording, stanza divisions, notes, and tone vary from edition to edition.
          Use this guide to identify what you are reading before comparing individual
          passages.
        </p>
      </header>

      <section className="manuscript-note">
        <h2>There is no single English Hávamál translation.</h2>
        <p>
          The poem survives in Old Norse, while English editions reflect different
          editorial choices and different periods of scholarship. The archive preserves
          each edition’s printed numbering instead of forcing every translation into the
          same sequence.
        </p>
        <p>
          <Link href="/compare">Open the edition comparison tool →</Link>{" · "}<Link href="/havamal/old-norse">Read the Old Norse texts →</Link>
        </p>
      </section>

      <div className="card-list">
        {editionRegistry.map((edition) => {
          const name = edition.translator ?? edition.editor ?? edition.editionTitle;
          return (
            <article className="flat-card" key={edition.slug}>
              <div className="section-kicker">
                {edition.publicationYear} ·{" "}
                {availabilityText(edition, stanzaCounts.get(edition.slug) ?? 0)}
              </div>
              <h2>{name}</h2>
              <p>
                <cite>{edition.editionTitle}</cite>
              </p>
              <p>{readingNotes[edition.slug] ?? edition.language}</p>
              <dl className="data-list">
                <dt>Language</dt>
                <dd>{edition.language}</dd>
                <dt>Rights</dt>
                <dd>{edition.licenseName}</dd>
              </dl>
              <Link href={`/editions/${edition.slug}`}>View edition details →</Link>
            </article>
          );
        })}
      </div>

      <section className="manuscript-note">
        <h2>Looking for a free copy?</h2>
        <p>
          The archive also keeps a short guide to legal public-domain scans, ebooks, and
          openly licensed editions.
        </p>
        <Link href="/free-editions">Find free Hávamál editions →</Link>
      </section>
    </div>
  );
}
