"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { CanonicalPassage } from "@/lib/types";
import { PassageText } from "@/components/passage-text";
import { useCompleteCorpus } from "@/lib/use-complete-corpus";
import { normalizeSearchText } from "@/lib/normalize";
import { track } from "@vercel/analytics";

export function CompareTool({
  passages,
  initialSlug,
}: {
  passages: CanonicalPassage[];
  initialSlug?: string;
}) {
  const corpus = useCompleteCorpus(passages);
  const allPassages = corpus.passages;
  const [slug, setSlug] = useState(
    initialSlug && passages.some((passage) => passage.slug === initialSlug)
      ? initialSlug
      : passages[0]?.slug ?? "",
  );
  const manuallySelected = useRef(false);
  useEffect(() => {
    if (!manuallySelected.current && initialSlug && allPassages.some((passage) => passage.slug === initialSlug)) {
      setSlug(initialSlug);
    } else if (!allPassages.some((passage) => passage.slug === slug)) {
      setSlug(allPassages[0]?.slug ?? "");
    }
  }, [allPassages, initialSlug, slug]);
  const current = useMemo(() => allPassages.find((passage) => passage.slug === slug), [allPassages, slug]);
  const [selected, setSelected] = useState<string[]>(() =>
    (passages.find((passage) => passage.slug === slug)?.editions ?? [])
      .slice(0, 4).map(({ edition }) => edition.slug),
  );
  const [showOldNorse, setShowOldNorse] = useState(false);
  const [passageQuery, setPassageQuery] = useState("");

  const passageMatches = useMemo(() => {
    const query = normalizeSearchText(passageQuery);
    if (query.length < 2) return [];

    return allPassages
      .filter((passage) =>
        normalizeSearchText(
          [
            passage.internalReference,
            passage.section,
            ...passage.editions.flatMap(({ edition, passage: editionPassage }) => [
              edition.translator ?? "",
              edition.editor ?? "",
              editionPassage.source_stanza_number,
              ...editionPassage.text_lines,
              ...(editionPassage.old_norse_lines ?? []),
            ]),
          ].join(" "),
        ).includes(query),
      )
      .slice(0, 6);
  }, [allPassages, passageQuery]);

  useEffect(() => {
    if (!current) {
      setSelected([]);
      return;
    }
    const available = current.editions.map(({ edition }) => edition.slug);
    setSelected((items) => {
      const stillAvailable = items.filter((item) => available.includes(item)).slice(0, 4);
      return stillAvailable.length ? stillAvailable : available.slice(0, 4);
    });
  }, [current]);

  const visible = current?.editions.filter(({ edition }) => selected.includes(edition.slug)) ?? [];
  const oldNorseAvailable = visible.some(({ passage }) => passage.old_norse_lines?.length);

  function choosePassage(value: string, source: "finder" | "select" = "select") {
    manuallySelected.current = true;
    track("Compare passage selected", { passage: value, source });
    setSlug(value);
    setShowOldNorse(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("passage", value);
      window.history.replaceState(window.history.state, "", url);
    }
  }

  function toggle(value: string) {
    const removing = selected.includes(value);
    if (!removing && selected.length >= 4) return;
    track("Compare translation toggled", {
      edition: value,
      action: removing ? "remove" : "add",
    });
    setSelected((items) =>
      removing ? items.filter((item) => item !== value) : [...items, value],
    );
  }

  return (
    <div className="compare-tool">
      <aside className="compare-controls">
        <label>
          Find a passage
          <input
            value={passageQuery}
            onChange={(event) => setPassageQuery(event.target.value)}
            placeholder="phrase, stanza number, or translator"
            autoComplete="off"
          />
        </label>

        {passageQuery.trim().length >= 2 ? (
          <div className="compare-passage-matches" aria-label="Matching passages">
            {passageMatches.length ? (
              passageMatches.map((passage) => {
                const primary = passage.editions[0];
                return (
                  <button
                    type="button"
                    key={passage.slug}
                    onClick={() => {
                      choosePassage(passage.slug, "finder");
                      setPassageQuery("");
                    }}
                  >
                    <strong>{passage.internalReference}</strong>
                    <span>
                      {primary?.passage.text_lines[0] ?? passage.section}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="muted">No matching passage.</p>
            )}
          </div>
        ) : null}

        <label>
          Passage
          <select
            value={slug}
            onChange={(event) => choosePassage(event.target.value)}
          >
            {allPassages.map((passage) => (
              <option key={passage.slug} value={passage.slug}>
                {passage.internalReference} · {passage.section}
              </option>
            ))}
          </select>
        </label>
        {current ? (
          <p><Link href={`/havamal/stanza/${current.slug}`}>Open passage and sources</Link></p>
        ) : null}
        {current ? (
          <fieldset>
            <legend>Editions (up to four)</legend>
            {current.editions.map(({ edition, passage }) => (
              <label key={edition.slug} className="check-row">
                <input
                  type="checkbox"
                  checked={selected.includes(edition.slug)}
                  onChange={() => toggle(edition.slug)}
                />
                <span>
                  {edition.translator ?? edition.editor}{edition.language === "Old Norse" ? " (Old Norse)" : ""}
                  <small>stanza {passage.source_stanza_number}</small>
                </span>
              </label>
            ))}
          </fieldset>
        ) : null}
        {oldNorseAvailable ? (
          <label className="check-row">
            <input
              type="checkbox"
              checked={showOldNorse}
              onChange={(event) => setShowOldNorse(event.target.checked)}
            />
            Show facing Old Norse where supplied
          </label>
        ) : null}
      </aside>
      <section className="comparison-grid" aria-live="polite">
        {visible.length ? (
          visible.map(({ edition, passage }) => (
            <PassageText
              key={edition.slug}
              edition={edition}
              passage={passage}
              headingLevel="h3"
              showOldNorse={showOldNorse}
            />
          ))
        ) : (
          <div className="empty-state">Select at least one edition to compare.</div>
        )}
      </section>
    </div>
  );
}
