import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");
const markerPattern = /\[\[(schema|maquette):([^\]\n]+)\]\]/g;

type Marker = { kind: "schema" | "maquette"; name: string };
type Definition = Marker & { component?: string };

function filesUnder(directory: string, extension: RegExp): string[] {
  return readdirSync(new URL(`${directory}/`, root), { withFileTypes: true }).flatMap((entry) => {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) return filesUnder(path, extension);
    return entry.isFile() && extension.test(entry.name) ? [path] : [];
  });
}

function markers(source: string): Marker[] {
  return [...source.matchAll(markerPattern)].map((match) => ({
    kind: match[1] as Marker["kind"],
    name: match[2].trim(),
  }));
}

function definitions(source: string): Definition[] {
  return [...source.matchAll(/\{\s*name:\s*"([^"]+)"\s*,\s*kind:\s*"(schema|maquette)"/g)]
    .map((match) => ({ name: match[1], kind: match[2] as Marker["kind"] }));
}

function componentDefinitions(source: string): Definition[] {
  return [...source.matchAll(/\{\s*name:\s*"([^"]+)"\s*,\s*kind:\s*"(schema|maquette)"[^}]*?\bcomponent:\s*([A-Za-z_$][\w$]*)/g)]
    .map((match) => ({ name: match[1], kind: match[2] as Marker["kind"], component: match[3] }));
}

function publishedMarkers(): Marker[] {
  const files = [
    ...filesUnder("content/coffre", /\.md$/),
    ...filesUnder("content/fondations", /\.md$/),
    ...filesUnder("content/hermes", /\.md$/),
    ...filesUnder("app/protocole/content", /\.md$/),
    "app/intro/content.md",
  ];
  return files.flatMap((file) => markers(read(file)));
}

function componentBlock(name: string, sourceFiles: readonly string[]): string | undefined {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const declaration = new RegExp(`(?:export\\s+)?(?:async\\s+)?(?:function|const)\\s+${escaped}\\b`);
  for (const path of sourceFiles) {
    const source = read(path);
    const match = declaration.exec(source);
    if (!match) continue;
    const start = match.index;
    const next = /\n(?:export\s+)?(?:async\s+)?(?:function|const)\s+[A-Za-z_$]/g;
    next.lastIndex = start + match[0].length;
    const end = next.exec(source)?.index ?? source.length;
    return source.slice(start, end);
  }
  return undefined;
}

test("les marqueurs publiés correspondent exactement aux définitions du registre", () => {
  const registry = read("components/schemas/registry.ts");
  const coffreSources = filesUnder("components/schemas/coffre", /\.tsx?$/).map(read).join("\n");
  const introSources = filesUnder("components/schemas/intro", /\.tsx?$/).map(read).join("\n");
  const protocoleSources = filesUnder("components/schemas/protocole", /\.tsx?$/).filter((path) => !path.endsWith("/kit-instance.tsx")).map(read).join("\n");
  const directRegistry = [...registry.matchAll(/\{\s*name:\s*"([^"]+)"\s*,\s*kind:\s*"(schema|maquette)"\s*,\s*course:\s*"([^"]+)"\s*,\s*component:\s*([A-Za-z_$][\w$]*)/g)]
    .map((match) => ({ name: match[1], kind: match[2] as Marker["kind"], component: match[4] }));
  const allDefinitions = [
    ...definitions(coffreSources),
    ...directRegistry,
    ...definitions(introSources),
    ...definitions(protocoleSources),
  ];
  const published = publishedMarkers();
  const key = ({ kind, name }: Marker) => `${kind}:${name}`;
  const definitionKeys = allDefinitions.map(key).sort();
  const publishedKeys = [...new Set(published.map(key))].sort();

  assert.equal(new Set(allDefinitions.map(({ name }) => name)).size, allDefinitions.length, "chaque nom de schéma est défini une seule fois hors doctrine");
  assert.deepEqual(definitionKeys, publishedKeys, "aucune définition orpheline hors doctrine et chaque marqueur publié a le bon type");
  for (const catalog of ["COFFRE_VISUAL_CATALOG", "INTRO_VISUAL_CATALOG", "PROTOCOLE_VISUAL_CATALOG", "DOCTRINE_VISUAL_CATALOG"]) {
    assert.match(registry, new RegExp(`${catalog}\\.map`), `${catalog} rejoint le registre`);
  }
});

test("les noms restent uniques et chaque visuel a un nom accessible", () => {
  const registry = read("components/schemas/registry.ts");
  const directories = [
    "components/schemas/coffre",
    "components/schemas/fondations",
    "components/schemas/hermes",
    "components/schemas/intro",
    "components/schemas/protocole",
    "components/schemas/doctrine",
    "components/schemas/croquis",
    "components/schemas/methode",
  ];
  const sourceFiles = [...directories.flatMap((directory) => filesUnder(directory, /\.tsx?$/)), "components/schemas/protocole.tsx"];
  const sourceDefinitions = sourceFiles.map(read).join("\n");
  const moduleComponents = componentDefinitions(sourceDefinitions);
  const directComponents = [...registry.matchAll(/\{\s*name:\s*"([^"]+)"\s*,\s*kind:\s*"(schema|maquette)"\s*,\s*course:\s*"[^"]+"\s*,\s*component:\s*([A-Za-z_$][\w$]*)/g)]
    .map((match) => ({ name: match[1], kind: match[2] as Marker["kind"], component: match[3] }));
  const catalogDefinitions = [...definitions(sourceDefinitions), ...directComponents];
  assert.equal(new Set(catalogDefinitions.map(({ name }) => name)).size, catalogDefinitions.length, "les noms de marqueurs sont uniques, doctrine comprise");

  const components = [...new Set([...moduleComponents, ...directComponents].map(({ component }) => component).filter((value): value is string => Boolean(value)))];
  for (const component of components) {
    const block = componentBlock(component, sourceFiles);
    assert.ok(block, `${component} a un composant source`);
    assert.match(block, /\b(?:title|ariaLabel|label|description|says)\s*(?:=|:)\s*["'`{]/, `${component} expose un nom ou une description accessible`);
  }

  const primitives = read("components/schemas/primitives.tsx");
  const kitFrame = read("components/schemas/kit/KitFrame.tsx");
  assert.match(primitives, /aria-labelledby=\{`\$\{titleId\} \$\{descriptionId\}`\}/);
  assert.match(kitFrame, /aria-label=\{accessibleName\}/);
});
