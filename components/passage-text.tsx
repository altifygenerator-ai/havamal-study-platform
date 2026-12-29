import type { EditionRegistryEntry, SourcePassage } from "@/lib/types";

export function PassageText({
  edition,
  passage,
  headingLevel = "h2",
  showOldNorse = false,
}: {
  edition: EditionRegistryEntry;
  passage: SourcePassage;
  headingLevel?: "h2" | "h3";
  showOldNorse?: boolean;
}) {
  const Heading = headingLevel;

  return (
    <article className={`passage-text${showOldNorse && passage.old_norse_lines?.length ? " dual-text" : ""}`}>
      <div className="passage-label">
        <Heading>
          {edition.translator ?? edition.editor} · stanza {passage.source_stanza_number}
        </Heading>
        <span>{edition.publicationYear}</span>
      </div>

      {showOldNorse && passage.old_norse_lines?.length ? (
        <div className="parallel-text-leaves">
          <section>
            <div className="parallel-label">Old Norse (edited text)</div>
            <blockquote lang="non">
              {passage.old_norse_lines.map((line, index) => (
                <span key={`non-${index}-${line}`}>{line}</span>
              ))}
            </blockquote>
          </section>
          <section>
            <div className="parallel-label">English translation</div>
            <blockquote lang="en">
              {passage.text_lines.map((line, index) => (
                <span key={`en-${index}-${line}`}>{line}</span>
              ))}
            </blockquote>
          </section>
        </div>
      ) : (
        <blockquote lang={edition.language === "Old Norse" ? "non" : "en"}>
          {passage.text_lines.map((line, index) => (
            <span key={`${index}-${line}`}>{line}</span>
          ))}
        </blockquote>
      )}

      <footer>
        <span>{edition.editionTitle}</span>
        <span><a href={passage.license_reference}>{edition.licenseName}</a></span>
        {passage.source_page ? <span>Source page {passage.source_page}</span> : null}
        <span><a href={passage.source_reference}>{passage.old_norse_source_reference ? "English source" : "Source"}</a>{passage.old_norse_source_reference ? <>{" · "}<a href={passage.old_norse_source_reference}>Old Norse source</a></> : null}{" · "}<a href={`/editions/${edition.slug}`}>Edition details</a></span>
        {edition.licenseStatus === "licensed" ? <small>{edition.attributionText}</small> : null}
      </footer>
      {edition.slug === "bray-1908" ? <p className="muted">For Bray’s Old Norse and printed notes, consult the <a href={passage.source_reference}>1908 page scan</a>.</p> : null}
      {passage.footnotes.length ? (
        <details className="manuscript-note">
          <summary>Notes from the published edition</summary>
          {passage.footnotes.map((note, index) => <p key={index}>{note}</p>)}
        </details>
      ) : null}
      {passage.alignment_relation && passage.alignment_relation !== "one_to_one" && passage.alignment_relation !== "uncertain" ? (
        <p className="muted">This edition divides the passage differently.</p>
      ) : null}
    </article>
  );
}
