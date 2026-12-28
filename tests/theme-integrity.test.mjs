import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const themes = JSON.parse(await readFile(new URL("../data/themes.json", import.meta.url), "utf8"));
const directory = new URL("../data/sources/", import.meta.url);
const registry = new Set(themes.map((theme) => theme.slug));
const sources = await Promise.all((await readdir(directory)).filter(name => name.endsWith(".json") && !name.startsWith("_")).map(async name => JSON.parse(await readFile(new URL(name, directory), "utf8"))));
const generated = [...new Set(sources.flatMap(source => source.passages.flatMap(passage => passage.themes)))];

test("every published source theme has a public theme record", () => {
  assert.ok(generated.length > 0);
  for (const slug of generated) {
    assert.ok(registry.has(slug), `missing public theme record for ${slug}`);
  }
});

test("theme slugs are unique", () => {
  assert.equal(registry.size, themes.length);
});
