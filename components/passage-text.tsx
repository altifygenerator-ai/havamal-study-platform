import { Fragment } from "react";
import type { EditionRegistryEntry, SourcePassage } from "@/lib/types";

function MarkedLine({ line, spans }: { line: string; spans?: Array<[number, number]> }) {
  if (!spans?.length) return <>{line}</>;
  const parts = spans.map(([start, end], index) => <Fragment key={index}>{line.slice(index ? spans[index - 1][1] : 0, start)}<em>{line.slice(start, end)}</em></Fragment>);
  return <>{parts}{line.slice(spans[spans.length - 1][1])}</>;
}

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
            <span key={`${index}-${line}`}><MarkedLine line={line} spans={passage.text_italic_spans?.[index]} /></span>
          ))}
        </blockquote>
      )}

      <footer>
        <span>{edition.editionTitle}</span>
        <span><a href={passage.license_reference}>{edition.licenseName}</a></span>
        {passage.source_page ? <span>{edition.slug === "thorpe-1866" ? "1906 reprint p." : "Source page"} {passage.source_page}</span> : null}
        <span><a href={passage.source_reference}>{passage.old_norse_source_reference ? "English source" : "Source"}</a>{passage.old_norse_source_reference ? <>{" · "}<a href={passage.old_norse_source_reference}>Old Norse source</a></> : null}{" · "}<a href={`/editions/${edition.slug}`}>Edition details</a></span>
        {passage.first_print ? <span><a href={passage.first_print.reference}>{passage.first_print.year} first printing, p. {passage.first_print.page}</a></span> : null}
        {edition.licenseStatus === "licensed" ? <small>{edition.attributionText}</small> : null}
      </footer>
      {edition.slug === "bugge-1867" ? <p className="muted">Italic letters mark expanded manuscript abbreviations in Bugge’s edition. See the printed page for his critical apparatus.</p> : null}
      {edition.slug === "bray-1908" || edition.slug === "bellows-1923" ? <p className="muted"><a href={`/editions/${edition.slug}#commentary`}>Read {edition.slug === "bray-1908" ? "Bray’s 1908" : "Bellows’s 1923"} introduction to Hávamál</a>.</p> : null}
      {passage.first_print?.variant ? <p className="manuscript-note">{passage.first_print.variant}</p> : null}
      {passage.prose_note ? <p className="muted">{passage.prose_note}</p> : null}
      {passage.footnotes.length ? (
        <details className="manuscript-note">
          <summary>{edition.slug === "thorpe-1866" ? "Notes from the 1906 reprint" : "Notes from the published edition"}</summary>
          {passage.footnotes.map((note, index) => <p key={index} style={{whiteSpace: "pre-line"}}>{note}</p>)}
        </details>
      ) : null}
      {passage.first_print?.notes?.length ? (
        <details className="manuscript-note">
          <summary>Notes from the {passage.first_print.year} first printing</summary>
          {passage.first_print.notes.map((note, index) => <div key={index}><p style={{whiteSpace: "pre-line"}}>{note.text}</p><p className="muted"><a href={note.reference}>Printed page {note.page}, note {note.number}</a></p></div>)}
          <p className="muted">Historical notes, reproduced from the original edition.</p>
        </details>
      ) : null}
      {passage.alignment_relation && passage.alignment_relation !== "one_to_one" && passage.alignment_relation !== "uncertain" ? (
        <p className="muted">This edition divides the passage differently.</p>
      ) : null}
    </article>
  );
}
