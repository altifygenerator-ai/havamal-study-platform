import Link from "next/link";
import { createMetadata } from "@/lib/seo";
export const metadata = createMetadata({
  title: "Text and Alignment Methodology",
  description: "Learn how The Hávamál Archive preserves edition-specific wording and numbering while aligning related passages for comparison.",
  path: "/methodology",
  index: true,
});



export default function Page() {
  return (
    <article className="narrow-shell prose-page">
      <div className="section-kicker">How the texts are handled</div>
      <h1>Methodology</h1>
      <p>
        The Hávamál survives through editions that do not always number, divide, or
        punctuate the poem in the same way. The archive keeps each edition intact and
        brings related passages together for comparison.
      </p>

      <h2>Choosing a text</h2>
      <p>
        Every text is tied to a named publication and a traceable source. Public
        domain and openly licensed editions may be reproduced when their wording and
        attribution can be checked. Copyrighted translations are not copied without
        permission.
      </p>

      <h2>Keeping editions distinct</h2>
      <p>
        Spelling, punctuation, line breaks, notes, and printed stanza numbers remain with
        the edition in which they appeared. The archive does not modernize one translation
        or silently alter it to resemble another.
      </p>

      <h2>Verification and alignment are separate</h2>
      <p>
        A digital transcription can be confidently matched to the corresponding passage
        in another edition without that transcription having been checked line by line
        against a printed scan by this archive. Texts checked against a named digital edition are stored with that edition’s page references and translator notes, rather than fetched from the web at reading time. The sources page states the current
        verification status separately from the alignment used for comparison.
      </p>

      <h2>Comparing stanzas</h2>
      <p>
        Related passages are placed together even when their printed numbers differ. When
        one edition splits a passage that another keeps together, the comparison reflects
        that difference rather than forcing a false one-to-one match. If a cross-edition
        match is not clear enough to support, the stanza remains readable in its own edition
        without being presented as an equivalent passage.
      </p>

      <h2>Old Norse text</h2>
      <p>
        Old Norse is shown only when it comes from an edition that may legally be displayed.
        Its spelling, punctuation, characters, and line divisions remain those of the
        chosen edition. Pettit’s normalized Old Norse is an edited reading text, not a diplomatic rendering of the Codex Regius. Both languages were checked against the publisher’s PDF at the word level; the publisher’s HTML supplies punctuation, notes, and line divisions. Bugge’s 1867 manuscript-based text retains his spelling and italicized abbreviation expansions. Bray’s 1908 facing text and notes have been checked against the printed edition at reading-text level; neither is claimed to be a character-perfect diplomatic transcription.
      </p>

      <h2>Notes and discussion</h2>
      <p>
        Translator notes, published commentary, personal notes, and reader discussion are
        presented separately. A reader’s interpretation is never presented as part of the
        original text or as scholarly consensus.
      </p>

      <h2>Historical context</h2>
      <p>
        The date of a surviving manuscript is not necessarily the date of the poem it contains.
        The archive distinguishes the manuscript, later printed editions, translations, and
        modern interpretations. Historical commentary should cite a named source. Where authorship,
        dating, or meaning is disputed, the uncertainty should remain visible.
      </p>
      <p><Link href="/havamal/overview">The Hávamál and its manuscript</Link></p>

      <h2>Corrections</h2>
      <p>
        Reported errors are checked against the cited edition before the text is changed.
        Accepted corrections remain part of the edition’s correction history.
      </p>
    </article>
  );
}
