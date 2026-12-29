import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "What Is the Hávamál? The Poem and Its Manuscript",
  description: "An introduction to the Old Norse Hávamál, its surviving manuscript, uncertain composition date, and the editions used to study it.",
  path: "/havamal/overview",
});

export default function Page() {
  return (
    <article className="narrow-shell prose-page">
      <JsonLd data={breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Hávamál", path: "/havamal" },
        { name: "The poem and its manuscript", path: "/havamal/overview" },
      ])} />
      <h1>The Hávamál and its manuscript</h1>
      <p>
        The Hávamál is an Old Norse poem preserved in the collection now known as the
        Poetic Edda. It includes counsel on conduct, hospitality and friendship, as
        well as passages concerning Óðinn and his knowledge. Its title is commonly
        translated as the sayings of the High One.
      </p>
      <h2>Codex Regius</h2>
      <p>
        The principal surviving manuscript is the Codex Regius of the Poetic Edda,
        GKS 2365 4to, written in Iceland around 1270. The Hávamál is the second poem
        in that collection. The manuscript date tells us when the surviving copy was
        written, not when each part of the poem was composed. The author or authors
        are unknown.
      </p>
      <p>
        The Árni Magnússon Institute has published a digital edition of the manuscript,
        with images of its pages and a diplomatic transcription. It is a separate
        resource from the modern editions and translations presented here.
      </p>
      <p><a href="https://www.arnastofnun.is/en/news/new-electronic-edition-codex-regius-poetic-edda">
        Codex Regius: electronic manuscript edition
      </a></p>
      <h2>Why stanza numbers differ</h2>
      <p>
        Printed editions do not always divide or number the poem alike. Cite the
        translator or editor, year, and printed stanza number, rather than treating
        a stanza number alone as a universal reference. The archive groups passages
        for comparison while retaining the numbers used in each edition.
      </p>
      <p><Link href="/methodology">Text and alignment methodology</Link></p>
      <h2>Reading the poem</h2>
      <ul>
        <li><Link href="/havamal">Browse the text and its translations</Link></li>
        <li><Link href="/havamal/old-norse">Read Hávamál in Old Norse</Link></li>
        <li><Link href="/compare">Compare editions of the same passage</Link></li>
        <li><Link href="/study/beginning-with-havamal">A first reading of the Hávamál</Link></li>
        <li><Link href="/free-editions">Free editions and scans</Link></li>
      </ul>
      <h2>Sources and further reading</h2>
      <ul>
        <li><a href="https://www.arnastofnun.is/en/news/new-electronic-edition-codex-regius-poetic-edda">
          Árni Magnússon Institute, New Electronic Edition of the Codex Regius of the Poetic Edda (2024).
        </a></li>
        <li><a href="https://vsnr.org/wp-content/uploads/2023/02/Havamal-complete.pdf">
          Viking Society for Northern Research, Hávamál, introduction on manuscript preservation and stanza division.
        </a></li>
        <li><a href="https://www.openbookpublishers.com/books/10.11647/obp.0308">
          Edward Pettit, The Poetic Edda: A Dual-Language Edition (2023), Hávamál, pp. 73–134.
        </a></li>
      </ul>
      <p><Link href="/sources">Archive edition and source records</Link></p>
    </article>
  );
}
