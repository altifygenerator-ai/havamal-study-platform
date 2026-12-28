# Source audit — 2026-12-28

This audit separates digital transcription checks, page-image collation, and cross-edition alignment.

| Edition | Source checked | Result |
|---|---|---|
| Henry Adams Bellows (1923) | Project Gutenberg 73533, Hovamol chapter | 165 numbered groups, 730 displayed lines, 61 stanza notes, source pages 29–67. Preserved spelling, punctuation, caesuras, parentheses and lacunae. Six unnumbered groups inside the notes excluded from stanza count. |
| Benjamin Thorpe (1866 translation) | Project Gutenberg 14726, Norrœna Society 1906 reprint | 166 numbered paragraphs, 14 linked or heading notes, printed source page references. The 1866 scan (archive.org/details/eddasmundarhinns00lond) was located; its OCR confirms the translation and distinct original verse layout, but full page-image collation remains pending. This is explicitly the reprint, not a diplomatic 1866 transcription. |
| Olive Bray (1908) | Internet Archive scan elderorpoeticedd01brayuoft, OCR; D. L. Ashliman's edited English text at sites.pitt.edu/~dash/havamal.html | The previously imported website text mixed Old Norse into English and contained transcription problems; the edited Pitt transcription and scan OCR differ, e.g. stanza 6. Neither is a replacement for the printed pages. English and Old Norse withheld pending collation. |
| Lee M. Hollander (1928) | Registered secondary transcript | Original printing not authenticated; do not substitute the 1962 revision. Withheld. |
| Edward Pettit (2023) | Publisher's edition and chapter record, DOI 10.11647/OBP.0308 | Official source identified, full text not acquired/checked. Withheld. CC BY-NC 4.0 restrictions remain. |
| Jackson Crawford (2019) | Bibliographic record | Copyrighted; no acquisition or reproduction without permission. |

## Independent original-print OCR comparison

The 1923 Bellows scan (archive.org/details/poeticedda00belluoft) and 1866 Thorpe scan (archive.org/details/eddasmundarhinns00lond) were also compared to every numbered record. Normalize words by lowercasing, ignoring punctuation and linked footnote markers, and joining hyphenated line breaks in OCR; use an ordered token sequence comparison over the poem, excluding the next poem and allowing intervening notes and page headings.

- Bellows: 99.62% of digital text tokens matched the 1923 print OCR in order. All 165 stanzas reached 90%; 146 matched all normalized tokens.
- Thorpe: 98.96% of digital text tokens matched the 1866 print OCR in order. All 166 stanzas reached 90%; 133 matched all normalized tokens.

OCR is not a diplomatic transcription. Remaining discrepancies may be OCR errors, reprint changes or transcription differences; punctuation, typography and original line breaks require page-image checks. No unresolved difference has been silently normalized into the source text.

## Verification scope

The 331 published records were extracted from structured source HTML, not inferred from other translations. Numeric coverage, stanza content, note counts and source page references are pinned by checksum in the corpus audit. The existing Thorpe structural alignment was checked at its principal reorderings and split/merged passages; it remains a comparison map, not a claim that every line is equivalent. An independent line-by-line comparison with the original printed page images has not been completed.

Normalization is limited to HTML whitespace and removal of page labels and stanza numbers from the text itself; page references are stored separately. Thorpe's linked footnote markers are preserved. The reprint uses paragraph formatting, rather than restoring verse lineation from another edition. Bellows editorial notes belong to his publication, not to the medieval poem.

Raw source HTML SHA-256:
- Bellows: 942078b203759b45288479fa48942b243cf9e827d8e9831f800ee2d4cb5406cc
- Thorpe: d4910671b795399be1d40620db2fc768c01f8dc8b13ac2f5f20e866cc8f03f2b

## Next collation

Check each facing English/Old Norse page in Bray's 1908 scan, recording page and stanza numbers, spelling, punctuation and lacunae. Check Bellows against 1923 page images and Thorpe's 1866 first printing separately. Obtain Hollander's authenticated first edition and Pettit's publisher text; retain license restrictions and edition-specific notes. No edition enters the reader solely on a successful HTTP fetch or a stanza count.
