import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

function schemaFiles(directory: string): string[] {
  return readdirSync(new URL(`../${directory}/`, import.meta.url), { withFileTypes: true }).flatMap((entry) => {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) return schemaFiles(path);
    return entry.isFile() && /\.(?:tsx?|css)$/.test(entry.name) ? [path] : [];
  });
}

const schemaSources = schemaFiles("components/schemas")
  .filter((path) => !path.includes("/doctrine/") && !path.includes("/kit/"))
  .map(read)
  .join("\n");

test("les schémas utilisent seulement les rôles de couleur de la DA", () => {
  for (const legacy of ["GOLD", "#e8d5b0", "#c4bfb7", "#d9d5cf", "border-white/[0.08]", "bg-gradient-to-b"]) {
    assert.doesNotMatch(schemaSources, new RegExp(legacy.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), legacy);
  }
  const css = read("components/schemas/schema.module.css");
  for (const token of ["--carte", "--em", "--sur-em", "--encre", "--t1", "--t2", "--t3", "--trait", "--err"]) {
    assert.match(css, new RegExp(`var\\(${token}\\)`), token);
  }
});

test("chaque figure et chaque SVG ont un nom, un titre et une description", () => {
  const primitives = read("components/schemas/primitives.tsx");
  assert.match(primitives, /<figure className=\{styles\.figure\} aria-labelledby=\{headingId\}>/);
  assert.match(primitives, /role="img"/);
  assert.match(primitives, /aria-labelledby=\{`\$\{titleId\} \$\{descriptionId\}`\}/);
  assert.match(primitives, /<title id=\{titleId\}>\{title\}<\/title>/);
  assert.match(primitives, /<desc id=\{descriptionId\}>\{description\}<\/desc>/);
});

test("le rendu des schémas utilise une bascule stable selon la largeur du conteneur", () => {
  const primitives = read("components/schemas/primitives.tsx");
  const motion = read("components/schemas/DiagramMotion.tsx");
  assert.match(primitives, /width: 680 \| 328/);
  assert.match(primitives, /layout="wide" width=\{680\}/);
  assert.match(primitives, /layout="compact" width=\{328\}/);
  assert.match(motion, /data-schema-container="true"/);
  const css = read("components/schemas/schema.module.css");
  assert.match(css, /container: build-schema \/ inline-size/);
  const switchRule = css.match(/@container build-schema \(min-width: (\d+)px\) \{([\s\S]*?)\n\}/);
  assert.ok(switchRule, "la bascule dépend du conteneur");
  const threshold = Number(switchRule[1]);
  assert.ok(threshold >= Math.ceil(680 * 12 / 14), "le texte large de 14 px reste au moins à 12 px");
  assert.match(css, /\.figure \.svg\s*\{\s*display: none;/s);
  assert.match(css, /\.figure \.compact\s*\{\s*display: block;/s);
  assert.match(switchRule[2], /\.figure \.wide\s*\{\s*display: block;/s);
  assert.match(switchRule[2], /\.figure \.compact\s*\{\s*display: none;/s);

});

test("le mouvement joue une fois et disparaît en mouvement réduit", () => {
  const motion = read("components/schemas/DiagramMotion.tsx");
  assert.match(motion, /motionAllowed\(\)/);
  assert.match(motion, /IntersectionObserver/);
  assert.match(motion, /threshold: 0\.12/);
  assert.match(motion, /observer\.disconnect\(\)/);
  assert.match(motion, /APP_SPRINGS\.doux/);
  assert.match(motion, /STEP_MS = 60/);
  assert.match(read("components/schemas/schema.module.css"), /prefers-reduced-motion: reduce/);
});

test("les blocs rendent leurs schémas depuis les marqueurs publiés", () => {
  const page = read("app/blocs/[id]/lire/page.tsx");
  const client = read("app/blocs/[id]/lire/ReaderClient.tsx");
  assert.doesNotMatch(page, /blocks\.server|blockDiagramsForSection|diagrams=/);
  assert.match(client, /sections=\{bloc\.sections\}/);
  assert.doesNotMatch(client, /diagrams|blocks\.server|SCHEMAS_BY_SECTION/);
});


test("le schéma du chapitre de mise en ligne suit la donnée réelle", () => {
  const data = read("app/beginner/sections.data.ts");
  const markdown = read("content/fondations/url.md");
  const reader = read("components/reader/FoundationReader.tsx");
  assert.match(data, /id: "url"/);
  assert.match(markdown, /\[\[schema:DuDossierAuDomaine\]\]/);
  assert.doesNotMatch(reader, /ProjectPipelineDiagram/);
  assert.doesNotMatch(reader, /use client/);
});


test("la planche admin rend le catalogue en large et compact et filtre par cours", () => {
  const page = read("app/admin/schemas/page.tsx");
  const board = read("app/admin/schemas/SchemaBoard.tsx");
  assert.match(page, /user\?\.app_metadata\?\.role !== "admin"/);
  assert.match(page, /<SchemaBoard searchParams=\{searchParams\}/);
  assert.match(board, /await searchParams/);
  assert.match(board, /query\.cours/);
  assert.match(board, /READER_VISUAL_CATALOG\.filter/);
  assert.match(board, /data-control-layout="wide"/);
  assert.match(board, /data-control-layout="compact"/);
  assert.match(read("app/admin/schemas/schemas.module.css"), /width: 720px/);
  assert.match(read("app/admin/schemas/schemas.module.css"), /width: 350px/);
});
