import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { GET as metadata } from '../app/api/skills/metadata/route';
import { SKILLS_CATALOG, SKILLS_CATALOG_V2, SKILLS_CATALOG_V3, SKILLS_CATALOG_V4, SKILLS_CATALOG_V5, SKILLS_CATALOG_V6, getSkillBySlug } from '../lib/skillsCatalog';
import { createSkillsPublicationManifest, parseSkillsPublicationManifest } from '../lib/skillsMetadata';
import { SKILLS_CATALOG_VERSION, SKILLS_MANIFEST_PATH } from '../lib/skills/publication';
import { getStoredSkillContent, readSkillEntryText } from '../lib/skills/storage';

const v2Names = SKILLS_CATALOG_V2.map((skill) => skill.fileName);
const v3Names = SKILLS_CATALOG_V3.map((skill) => skill.fileName);
const v4Names = SKILLS_CATALOG_V4.map((skill) => skill.fileName);
const v5Names = SKILLS_CATALOG_V5.map((skill) => skill.fileName);
const v6Names = SKILLS_CATALOG_V6.map((skill) => skill.fileName);
const v7Names = SKILLS_CATALOG.map((skill) => skill.fileName);
const id = '20261002T220000000Z-abcdef12';
const bytes = Buffer.from('synthetic archive fixture');
const make = (files: string[], catalogVersion: number) => ({
  ...createSkillsPublicationManifest(
    id,
    files.map((fileName) => ({
      fileName,
      storagePath: `releases/${id}/${fileName}`,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    }))
  ),
  catalogVersion,
});

test('catalogues v2 to v6 stay frozen while v7 ships the full site pack', () => {
  assert.equal(SKILLS_CATALOG_VERSION, 7);
  assert.equal(SKILLS_MANIFEST_PATH, 'catalogs/v7/manifest.json');
  assert.equal(v2Names.length, 7);
  assert.equal(v3Names.length, 8);
  assert.equal(v4Names.length, 7);
  assert.equal(v5Names.length, 8);
  assert.ok(!v2Names.includes('product-film-factory.zip'));
  assert.ok(v3Names.includes('product-film-factory.zip'));
  assert.ok(v3Names.includes('code-motion-production.zip'));
  assert.ok(v4Names.includes('product-film-factory.zip'));
  assert.ok(!v4Names.includes('code-motion-production.zip'));
  assert.ok(!v4Names.includes('offer-systems.zip'));
  assert.ok(v5Names.includes('offer-systems.zip'));
  assert.deepEqual(
    v6Names,
    v5Names.map((name) => (name === 'ux-ui-design.zip' ? 'premium-orsayn-design.zip' : name))
  );
  assert.deepEqual(
    v7Names,
    v6Names.map((name) => (name === 'oracle-site-web.md' ? 'oracle-site-web.zip' : name))
  );
  assert.equal(getSkillBySlug('ux-ui-design')?.slug, 'premium-orsayn-design');
  assert.ok(parseSkillsPublicationManifest(make(v2Names, 2), v2Names));
  assert.equal(parseSkillsPublicationManifest(make(v3Names, 3), v2Names), null);
  assert.equal(parseSkillsPublicationManifest(make(v3Names, 3), v4Names), null);
  assert.equal(parseSkillsPublicationManifest(make(v4Names, 4), v3Names), null);
  assert.equal(parseSkillsPublicationManifest(make(v4Names, 4), v5Names), null);
  assert.equal(parseSkillsPublicationManifest(make(v5Names, 5), v4Names), null);
  assert.equal(parseSkillsPublicationManifest(make(v5Names, 5), v6Names), null);
  assert.equal(parseSkillsPublicationManifest(make(v6Names, 6), v7Names), null);
});

test('current storage and metadata read only the v7 pointer and reject the wrong version or set', async () => {
  const saved = {
    fetch: globalThis.fetch,
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'synthetic-test-key';
  const publishedManifest = make(v7Names, 7);
  let manifest: unknown = publishedManifest;
  const requests: string[] = [];
  globalThis.fetch = async (input) => {
    const url = String(input);
    requests.push(url);
    if (url.endsWith('/catalogs/v7/manifest.json')) {
      return new Response(JSON.stringify(manifest));
    }
    if (url.includes('/releases/')) return new Response(bytes);
    return new Response('not found', { status: 404 });
  };
  try {
    const productFilm = SKILLS_CATALOG.find((skill) => skill.slug === 'product-film-factory');
    assert.ok(productFilm);
    assert.ok(await getStoredSkillContent(productFilm));
    const metadataResponse = await metadata();
    assert.equal(metadataResponse.status, 200);
    assert.deepEqual(await metadataResponse.json(), {
      publishedAt: publishedManifest.publishedAt,
      releaseId: id,
      artifacts: publishedManifest.artifacts.map(({ fileName, sha256 }) => ({ fileName, sha256 })),
    });
    for (const invalid of [
      createSkillsPublicationManifest(id, []),
      make(v7Names, 6),
      make(v6Names, 7),
    ]) {
      manifest = invalid;
      assert.equal(await getStoredSkillContent(productFilm), null);
      assert.equal((await metadata()).status, 502);
    }
    assert.ok(requests.some((url) => url.endsWith('/catalogs/v7/manifest.json')));
    assert.ok(requests.every((url) => !url.endsWith('/catalogs/v6/manifest.json')));
    assert.ok(requests.every((url) => !url.endsWith('/catalogs/v5/manifest.json')));
    assert.ok(requests.every((url) => !url.endsWith('/catalogs/v4/manifest.json')));
    assert.ok(requests.every((url) => !url.endsWith('/catalogs/v3/manifest.json')));
    assert.ok(requests.every((url) => !url.endsWith('/catalogs/v2/manifest.json')));
    assert.ok(requests.every((url) => !url.endsWith('/skills/manifest.json')));
  } finally {
    globalThis.fetch = saved.fetch;
    if (saved.url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = saved.url;
    if (saved.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = saved.key;
  }
});

test('the assistant reads the root SKILL.md of a stored archive and nothing else', () => {
  const entry = (name: string, text: string, method = 0) => {
    const file = Buffer.from(name), data = Buffer.from(text), head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(method, 8);
    head.writeUInt32LE(data.length, 18); head.writeUInt32LE(data.length, 22); head.writeUInt16LE(file.length, 26);
    return Buffer.concat([head, file, data]);
  };
  const nested = entry('pack/sub/SKILL.md', 'interne'), root = entry('pack/SKILL.md', 'entrée é');
  assert.equal(readSkillEntryText('markdown'), 'markdown');
  assert.equal(readSkillEntryText(new Uint8Array(Buffer.concat([nested, root]))), 'entrée é');
  assert.equal(readSkillEntryText(nested), null);
  assert.equal(readSkillEntryText(root.subarray(0, root.length - 3)), null);
  assert.equal(readSkillEntryText(entry('pack/SKILL.md', 'x', 8)), null);
});
