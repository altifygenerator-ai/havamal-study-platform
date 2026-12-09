import Link from "next/link";
import { editionRegistry } from "@/lib/data";
import { getCompleteCorpus, getCompleteEditionSource } from "@/lib/complete-corpus";
import { createMetadata } from "@/lib/seo";
export const metadata = createMetadata({
  title: "Hávamál Editions and Translators",
  description: "Browse Hávamál editions and translators, including publication details, source information, license terms, and available stanzas.",
  path: "/editions",
  index: true,
});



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
        <h1>Editions & translators</h1>
        <p>
          Read the Hávamál through translators working in different periods, styles,
          and scholarly traditions.
        </p>
      </header>
      <nav className="folio-actions" aria-label="Edition guides">
        <Link href="/translations">Which translation should I read?</Link>
        <Link href="/free-editions">Free editions, scans, and PDFs</Link>
      </nav>
      <div className="card-list">
        {editionRegistry.map((edition) => {
          const stanzaCount = stanzaCounts.get(edition.slug) ?? 0;
          return (
          <article className="flat-card" key={edition.slug}>
            <div className="section-kicker">
              {stanzaCount
                ? `Read online · ${stanzaCount} stanzas`
                : edition.licenseStatus === "permission_required"
                  ? "Edition overview"
                  : "Text temporarily unavailable"}
            </div>
            <h2>{edition.translator || edition.editor}</h2>
            <p>
              <cite>{edition.editionTitle}</cite> ({edition.publicationYear})
            </p>
            <p>{edition.licenseName}</p>
            <Link href={`/editions/${edition.slug}`}>
              {stanzaCount ? "Open this edition" : "About this edition"}
            </Link>
          </article>
          );
        })}
      </div>
    </div>
  );
}
