import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("le lecteur de développement sait cibler un visuel Hermes", () => {
  const page = read("app/dev/lecteur/page.tsx");
  const scroll = read("app/dev/lecteur/DevReaderScroll.tsx");
  assert.match(page, /course === "hermes"/);
  assert.match(page, /HERMES_CHAPTER_PATHS/);
  assert.match(page, /hermesIntroductionMarkdown/);
  assert.match(scroll, /data-reader-visual-name/);
});
