import Link from "next/link";
import { getCompleteEditionSource } from "@/lib/complete-corpus";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Hávamál in Old Norse: Bugge, Bray and Pettit",
  description: "Read the Old Norse Hávamál in three named editions, with original printed stanza numbers, sources, and English translations for comparison.",
  path: "/havamal/old-norse",
  index: true,
});

export const revalidate = 86_400;

const editions = [
  { slug: "bugge-1867", label: "Sophus Bugge (1867)", description: "A manuscript-based critical edition. Bugge retains spellings such as vm and oc; italic letters mark manuscript abbreviations that he expanded." },
  { slug: "bray-1908", label: "Olive Bray (1908)", description: "Old Norse on the facing pages of Bray’s English translation, with her published notes and introduction." },
  { slug: "pettit-2023", label: "Edward Pettit (2023)", description: "A modern normalized Old Norse edition alongside Pettit’s English translation, published under a noncommercial license." },
];

export default async function Page() {
  const sources = await Promise.all(editions.map(e => getCompleteEditionSource(e.slug)));
  return (
    <div className="page-shell">
      <header className="page-heading">
        <div>
          <div className="section-kicker">Hávamál</div>
          <h1>Hávamál in Old Norse</h1>
        </div>
        <p>Read the poem in the language in which it survives, and compare the choices made by different editors.</p>
      </header>
      <section className="manuscript-note">
        <h2>The manuscript and the editions</h2>
        <p>The Codex Regius of the Poetic Edda (GKS 2365 4to) is the principal surviving medieval manuscript of Hávamál. A printed edition is not the same as a facsimile: editors may expand abbreviations, normalize spelling, supply punctuation, or arrange stanzas differently.</p>
        <p><a href="https://handrit.is/manuscript/view/is/GKS04-2365/0#mode/2up">View the manuscript at Handrit.is</a>{" · "}<Link href="/havamal/overview">About the poem and its transmission</Link></p>
      </section>
      <div className="card-list">
        {editions.map((edition, i) => (
          <article className="flat-card" key={edition.slug}>
            <h2>{edition.label}</h2>
            <p>{edition.description}</p>
            {sources[i] ? <p><Link href={`/editions/${edition.slug}/stanza/1`}>Read from stanza 1</Link>{" · "}<Link href={`/editions/${edition.slug}`}>All {sources[i]!.passages.length} stanzas and edition details</Link></p> : <p><Link href={`/editions/${edition.slug}`}>Edition and source details</Link></p>}
          </article>
        ))}
      </div>
      <section className="manuscript-note">
        <h2>Compare a passage</h2>
        <p>Use the comparison reader to put Old Norse and English beside each other. The archive retains each edition’s printed numbers; the comparison index is based on Bellows.</p>
        <p><Link href="/compare">Compare editions →</Link>{" · "}<Link href="/sources">Source verification →</Link></p>
      </section>
    </div>
  );
}
