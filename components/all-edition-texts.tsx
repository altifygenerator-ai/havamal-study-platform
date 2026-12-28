import { PassageText } from "@/components/passage-text";
import type { CanonicalPassage } from "@/lib/types";

export function AllEditionTexts({
  passage,
  excludeEditionSlug,
}: {
  passage: CanonicalPassage;
  excludeEditionSlug?: string;
}) {
  const editions = passage.editions.filter(
    ({ edition }) => edition.slug !== excludeEditionSlug,
  );

  if (passage.editions.length < 2 || !editions.length) return null;

  return (
    <details className="all-edition-details">
      <summary>
        {excludeEditionSlug ? "View other translations" : "View all translations together"}
        <span>{editions.length} editions</span>
      </summary>
      <section aria-labelledby="other-translations-heading">
        <h2 className="sr-only" id="other-translations-heading">
          Available editions of this passage
        </h2>
        <div className="comparison-grid all-edition-grid">
          {editions.map(({ edition, passage: editionPassage }) => (
            <PassageText
              edition={edition}
              headingLevel="h3"
              key={`${edition.slug}-${editionPassage.source_stanza_number}`}
              passage={editionPassage}
              showOldNorse={Boolean(editionPassage.old_norse_lines?.length)}
            />
          ))}
        </div>
      </section>
    </details>
  );
}
