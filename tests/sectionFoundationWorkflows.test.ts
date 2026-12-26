import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { ANGLE_MORT, SECTIONS, SOCLE_COUNT } from "../app/beginner/sections.data";
import {
  allFoundationIntroductions,
  allFoundationMarkdown,
  foundationMarkdown,
} from "../lib/fondations/content";
import { collectFondationsDocuments } from "../lib/knowledge/sources";
import { buildSearchCatalog, searchCatalog } from "../lib/search/catalog";

const read = (relativePath: string) => readFileSync(new URL(`../${relativePath}`, import.meta.url), "utf8");

test("les Fondations suivent l'ordre validé sans changer les identifiants", () => {
  assert.deepEqual(SECTIONS.map((section) => section.id), [
    "mindset",
    "role",
    "vision",
    "bruit",
    "methode-ia",
    "masse",
    "psychologie",
    "vente",
    "copywriting",
    "marketing",
    "penser",
    "environnement",
    "visuels",
    "site-web",
    "url",
  ]);
  assert.equal(SECTIONS[SOCLE_COUNT].id, "penser");
  assert.deepEqual([...SECTIONS, ANGLE_MORT].map((section) => Number(section.num)), [...SECTIONS, ANGLE_MORT].map((_, index) => index + 1));
  assert.equal(ANGLE_MORT.id, "angle-mort");
});

test("les fichiers Markdown publics excluent les notes internes et le titre déjà rendu", () => {
  const chapters = allFoundationMarkdown();
  const introductions = allFoundationIntroductions();
  assert.equal(chapters.length, SECTIONS.length + 1);
  assert.equal(introductions.length, 2);

  for (const { id, content } of [...chapters, ...introductions]) {
    const body = content.replace(/^---\n[\s\S]*?\n---\n/, "");
    assert.doesNotMatch(body, /^#\s/m, `${id}: titre H1 dupliqué`);
    assert.doesNotMatch(content, /^## Inventaire des idées/m, `${id}: inventaire interne exposé`);
    assert.doesNotMatch(content, /^## Spécifications? (?:des |du )?(?:schémas|maquettes)/m, `${id}: spécification interne exposée`);
    assert.doesNotMatch(content, /[\u2013\u2014]/, `${id}: tiret interdit`);
    assert.doesNotMatch(content, /^(?:~~~|```)text/m, `${id}: prompt à recopier`);
  }

  assert.match(foundationMarkdown("copywriting"), /:::avant-apres/);
  assert.match(foundationMarkdown("url"), /```bash[\s\S]*git push -u origin main/);
  assert.match(foundationMarkdown("angle-mort"), /LE\u00a0COFFRE/);
  assert.doesNotMatch(foundationMarkdown("angle-mort"), /\{(?:COFFRE_LABEL|COFFRE_PRICE|UPGRADE_PRICE)\}/);
});

test("le lecteur commun reçoit le Markdown après la garde d'accès", () => {
  const detail = read("app/beginner/[sectionId]/page.tsx");
  const foundationReader = read("components/reader/FoundationReader.tsx");
  const readerView = read("components/reader/ReaderView.tsx");

  assert.equal(detail.includes('"use client"'), false);
  assert.ok(detail.indexOf('tier !== "beginner"') < detail.indexOf("foundationMarkdown(current.id)"));
  assert.match(detail, /markdown=\{markdown\}/);
  assert.match(foundationReader, /markdown: chapter\.id === currentId \? markdown : undefined/);
  assert.match(readerView, /currentMarkdown \? <ReaderProse/);
  assert.match(readerView, /videoIntroductionMarkdown/);
  assert.equal(existsSync(new URL("../app/beginner/sections.components.tsx", import.meta.url)), false);
});

test("la recherche et le corpus utilisent le nouveau texte sans l'exposer au palier gratuit", async () => {
  const beginnerCatalog = buildSearchCatalog("beginner");
  assert.ok(searchCatalog(beginnerCatalog, "médecin où tu as mal").some((item) => item.id === "chapter-vente"));
  assert.deepEqual(searchCatalog(buildSearchCatalog("free"), "médecin où tu as mal"), []);

  const documents = await collectFondationsDocuments();
  assert.equal(documents.length, SECTIONS.length + 3);
  assert.ok(documents.every((document) => document.source === "fondations" && document.tier === "beginner"));
  assert.match(documents.find((document) => document.sourceId === "vente")?.content ?? "", /Pense à ton médecin/);
});

test("les actifs publics n'exposent pas de connexion interne ni de preuve sociale non étayée", () => {
  const brandLogoReadme = read("public/brand-logos/README.md");
  const blocClient = read("app/blocs/[id]/BlocClient.tsx");

  assert.equal(brandLogoReadme.includes("treg.to"), false);
  assert.equal(blocClient.includes("Communauté privée de builders actifs"), false);
});
