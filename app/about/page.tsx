import Link from "next/link";
import { createMetadata } from "@/lib/seo";
export const metadata = createMetadata({
  title: "About the Hávamál Archive",
  description: "Learn about The Hávamál Archive, a free resource for reading, comparing, citing, studying, and discussing the Hávamál.",
  path: "/about",
  index: true,
});



export default function Page() {
  return (
    <article className="narrow-shell prose-page">
      <div className="section-kicker">About the archive</div>
      <h1>A place to read before deciding what the text means.</h1>
      <p>
        The Hávamál Archive brings several editions of the poem into one reading space so
        that differences in wording, numbering, and tone are easier to see.
      </p>
      <p>
        It is made for Pagans, Heathens, students, scholars, writers, and curious readers.
        You can browse without an account, compare translations, follow themes, create
        credited quote cards, and read community discussion.
      </p>
      <p>
        The archive does not offer a new translation or a single approved interpretation.
        Its purpose is to keep the texts visible and give readers room to study them
        carefully.
      </p>

      <h2>How the archive is maintained</h2>
      <p>
        Texts are tied to named editions and traceable sources. Edition wording and printed
        stanza numbers are kept separate from the archive’s cross-edition alignment, and
        uncertain matches are not presented as equivalents. Corrections are checked against
        the cited source before the public text is changed.
      </p>
      <p>
        <Link href="/sources">Review the sources</Link>,{" "}
        <Link href="/methodology">read the methodology</Link>, or{" "}
        <Link href="/corrections">report a correction</Link>.
      </p>
    </article>
  );
}
