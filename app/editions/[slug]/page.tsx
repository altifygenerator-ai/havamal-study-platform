import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { editionRegistry, getEdition } from "@/lib/data";
import { getCompleteCorpus, getCompleteEditionSource } from "@/lib/complete-corpus";
import { breadcrumbJsonLd, createMetadata } from "@/lib/seo";

export const revalidate = 86_400;
export const dynamicParams = false;

export function generateStaticParams() {
  return editionRegistry.map((edition) => ({ slug: edition.slug }));
}


export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const edition = getEdition(slug);

  if (!edition) {
    return createMetadata({
      title: "Edition Not Found",
      description: "This Hávamál edition is not available.",
      path: `/editions/${slug}`,
      index: false,
    });
  }

  await getCompleteCorpus();
  const source = await getCompleteEditionSource(slug);
  const stanzaCount = source?.passages.length ?? 0;
  const name = edition.translator ?? edition.editor ?? edition.editionTitle;

  const metadataOnly = edition.licenseStatus === "permission_required";

  return createMetadata({
    title: edition.language === "Old Norse" ? `${name} Hávamál Old Norse Text (${edition.publicationYear})` : `${name} Hávamál Translation (${edition.publicationYear})`,
    description: metadataOnly
      ? `Bibliographic information for ${name}’s ${edition.publicationYear} Hávamál edition, with publication and source details. Copyrighted text is not reproduced here.`
      : `Read about ${name}’s ${edition.publicationYear} Hávamál edition, including publication details, source information and license terms${stanzaCount ? `, with ${stanzaCount} stanzas to read` : ""}.`,
    path: `/editions/${slug}`,
    // The bibliographic page remains useful and stable even if a registered
    // source is temporarily unavailable. Avoid flipping noindex on transient
    // source failures.
    index: true,
  });
}

function availability(value: boolean, yes: string, no: string) {
  return value ? yes : no;
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const edition = getEdition(slug);
  if (!edition) notFound();

  await getCompleteCorpus();
  const source = await getCompleteEditionSource(slug);
  const passages = source?.passages ?? [];

  const editionName = edition.translator ?? edition.editor ?? edition.editionTitle;

  return (
    <div className="page-shell">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Editions", path: "/editions" },
          { name: editionName, path: `/editions/${edition.slug}` },
        ])}
      />
      <header className="page-heading">
        <div>
          <div className="section-kicker">Edition</div>
          <h1>{edition.translator || edition.editor}</h1>
        </div>
        <p>
          <cite>{edition.editionTitle}</cite>, published {edition.publicationYear}.
        </p>
      </header>

      <div className="editorial-grid">
        <article className="span-7">
          <h2>Publication details</h2>
          <dl className="data-list">
            <dt>Work</dt>
            <dd>{edition.workTitle}</dd>
            {edition.translator ? <><dt>Translator</dt><dd>{edition.translator}</dd></> : null}
            {edition.editor ? (
              <>
                <dt>Editor</dt>
                <dd>{edition.editor}</dd>
              </>
            ) : null}
            <dt>Year</dt>
            <dd>{edition.publicationYear}</dd>
            <dt>Language</dt>
            <dd>{edition.language}</dd>
            <dt>Text source</dt>
            <dd>
              <a href={edition.sourceLocation}>{edition.sourceProvider}</a>
            </dd>
          </dl>
        </article>

        <article className="span-5">
          <h2>Use and attribution</h2>
          <dl className="data-list">
            <dt>License</dt>
            <dd>{edition.licenseName}</dd>
            <dt>Read online</dt>
            <dd>
              {passages.length
                ? `Available · ${passages.length} stanzas`
                : edition.licenseStatus === "permission_required"
                  ? "Not reproduced"
                  : edition.enabled && edition.fullTextDisplayAllowed
                    ? "Pending source verification"
                    : "Unavailable"}
            </dd>
            <dt>Noncommercial reuse</dt>
            <dd>{availability(edition.noncommercialReuseAllowed, "Permitted", "Not confirmed")}</dd>
            <dt>Commercial reuse</dt>
            <dd>{availability(edition.commercialReuseAllowed, "Permitted", "Not confirmed")}</dd>
            <dt>Quote cards</dt>
            <dd>{availability(Boolean(passages.length) && edition.quoteCardExportAllowed, "Available", "Unavailable")}</dd>
            <dt>Attribution</dt>
            <dd>{edition.attributionText}</dd>
          </dl>
        </article>
      </div>

      {edition.sourceNotes ? <p className="manuscript-note">{edition.sourceNotes}</p> : null}
      {source?.editorial_commentary ? <p><a href="#commentary">Read the original introduction to Hávamál →</a></p> : null}
      <h2 className="rule-heading">Stanzas in this edition</h2>
      {passages.length ? (
        <div className="passage-index">
          {passages.map((passage) => {
            const aligned =
              passage.review_status === "published" &&
              Boolean(passage.canonical_slug) &&
              passage.alignment_confidence !== "uncertain" &&
              passage.alignment_relation !== "uncertain";
            return (
              <Link
                href={`/editions/${slug}/stanza/${passage.source_stanza_number}`}
                className="passage-index-row"
                key={`${slug}-${passage.source_stanza_number}`}
              >
                <span>Stanza {passage.source_stanza_number}</span>
                <strong>{passage.text_lines[0] || "Open stanza"}</strong>
                <span>{aligned ? "Comparison available" : "Edition text"}</span>
              </Link>
            );
          })}
        </div>
      ) : edition.licenseStatus === "permission_required" ? (
        <div className="manuscript-note">
          <h2>About this edition</h2>
          <p>
            This archive does not reproduce the copyrighted translation. The edition
            record is provided so readers can identify the book, publication year, and
            source without confusing it with the public-domain translations available
            here.
          </p>
          <p>
            <a href={edition.sourceLocation}>Visit the translator or publisher page →</a>
          </p>
          <p>
            <Link href="/translations">Compare the translations available in the archive →</Link>
          </p>
        </div>
      ) : edition.enabled && edition.fullTextDisplayAllowed ? (
        <div className="manuscript-note">
          <h2>Text not yet verified</h2>
          <p>
            The text is not reproduced here until the source and transcription have been checked. You can consult the registered source below.
          </p>
          <p>
            <a href={edition.sourceLocation}>Open the registered source →</a>
          </p>
          <p>
            <Link href="/translations">Choose another available translation →</Link>
          </p>
        </div>
      ) : (
        <div className="empty-state">The full text of this edition is not available here.</div>
      )}
      {source?.editorial_commentary ? (
        <section id="commentary" className="manuscript-note">
          <h2>{source.editorial_commentary.title}</h2>
          <p><strong>{edition.translator ?? edition.editor}, {edition.publicationYear} · Introduction, pp. {source.editorial_commentary.source_page}</strong></p>
          <p>This is historical commentary from the named edition, not part of the poem. Its interpretations and terminology reflect scholarship of its time and are not necessarily accepted today. <a href={source.editorial_commentary.source_reference}>Read the original printing.</a></p>
          {source.editorial_commentary.paragraphs.map((paragraph, index) => <p key={index} style={{whiteSpace: "pre-line"}}>{paragraph}</p>)}
        </section>
      ) : null}
    </div>
  );
}
