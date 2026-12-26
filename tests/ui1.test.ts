import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { APP_SPRINGS, spring } from "../lib/ui/motion";
import { APP_SOUNDS, SOUND_STORAGE_KEY } from "../lib/ui/sound";
import { completedBlocCount, programmeForTier } from "../lib/programme";
import { buildParcours, firstParcoursChapter } from "../lib/parcours";
import { blocIdFromDisplayNumber } from "../lib/blocCatalog";
import { buildSearchCatalog, searchCatalog } from "../lib/search/catalog";
import { groupVideosByMonth } from "../lib/nouveautes/videos";
import { buildContinueRail } from "../lib/dashboard/today";
import { TOOL_LOGOS, toolLogoSrc } from "../lib/tools/registry";
import { navItemsFor } from "../components/da/MemberTabbar";

test("le programme projette les accès réels pour chaque palier", () => {
  const byTier = Object.fromEntries(["free", "preview", "beginner", "full"].map((tier) => [tier, programmeForTier(tier)]));
  const cardsOf = (tier: string, id: string) => byTier[tier].find((section) => section.id === id)!.cards;
  for (const tier of Object.keys(byTier)) assert.deepEqual(byTier[tier].map((section) => section.id), ["fondations", "commencer", "blocs"]);
  assert.ok(byTier.free.flatMap((section) => section.cards).every((card) => card.locked));
  assert.equal(cardsOf("preview", "blocs")[0].locked, false);
  assert.ok(cardsOf("preview", "blocs").slice(1).every((card) => card.locked));
  assert.ok(cardsOf("beginner", "commencer").every((card) => !card.locked));
  assert.equal(cardsOf("beginner", "blocs")[0].locked, false);
  assert.ok(cardsOf("beginner", "blocs").slice(1).every((card) => card.locked));
  assert.ok(byTier.full.flatMap((section) => section.cards).every((card) => !card.locked));
  assert.equal(completedBlocCount(["b1-s0", "b1-s1", "b1-s2", "b1-s3", "b1-s4b", "b1-s4"]), 1);
  assert.equal(completedBlocCount(["b1-s0", "b1-s1"]), 0);
});

test("la reprise saute les chapitres terminés sans ouvrir les étapes payantes", () => {
  const progress = { "fondations-1": 100, "fondations-2": 100, "bloc-1": 17 };
  const stages = buildParcours("beginner", progress, undefined, new Set(["b1-s0"]));
  assert.equal(firstParcoursChapter(stages)?.chapter.id, "b1-s1");
  assert.ok(stages.slice(2).every(stage => stage.state === "locked" && stage.href === "/checkout"));
  assert.equal(buildParcours("full", { hermes: 100 }).find(stage => stage.id === "deleguer")?.state, "done");
});

test("la section Fondations est à part, en tête, ouverte à tous les membres (débutant comme avancé)", () => {
  for (const tier of ["beginner", "full"]) {
    const [first] = programmeForTier(tier);
    assert.equal(first.id, "fondations");
    assert.equal(first.feature, true);
    assert.equal(first.cards.length, 1);
    assert.equal(first.cards[0].href, "/hors-serie");
    assert.equal(first.cards[0].locked, false);
  }
  for (const tier of ["free", "preview"]) assert.equal(programmeForTier(tier)[0].cards[0].locked, true);
});

test("la recherche ne renvoie que les vidéos, chapitres et skills du catalogue réel", () => {
  const catalog = buildSearchCatalog("full");
  assert.ok(catalog.length > 0);
  assert.deepEqual([...new Set(catalog.map((item) => item.kind))].sort(), ["Chapitre", "Skill", "Vidéo"]);
  assert.equal(catalog.some((item) => /EXEMPLE|fichier/i.test(item.title)), false);
  assert.ok(searchCatalog(catalog, "outils projet").some((item) => item.href === "/blocs/2"));
  assert.ok(searchCatalog(catalog, "oracle").some((item) => item.kind === "Skill"));
  assert.equal(buildSearchCatalog("free").some((item) => item.id === "video-hermes"), false);
});

test("sons et ressorts reprennent les réglages de la maquette", () => {
  assert.equal(SOUND_STORAGE_KEY, "btv-sfx");
  assert.deepEqual(APP_SOUNDS, {
    click: { file: "ref-ui-click.wav", volume: 0.34, rate: 1 },
    select: { file: "selection-1.wav", volume: 0.3, rate: 1 },
    open: { file: "ref-soft-woosh.wav", volume: 0.22, rate: 1 },
    confirm: { file: "ref-confirm-bubble.wav", volume: 0.3, rate: 1 },
    error: { file: "ref-ui-click.wav", volume: 0.3, rate: 0.66 },
  });
  assert.deepEqual(APP_SPRINGS.doux, spring(0.5, 0));
  assert.deepEqual(APP_SPRINGS.vif, spring(0.5, 0.15));
  assert.deepEqual(APP_SPRINGS.rebond, spring(0.5, 0.3));
  assert.match(APP_SPRINGS.vif.easing, /^linear\(/);
});

test("chaque entrée du registre d'outils pointe vers un vrai logo public", () => {
  for (const name of Object.keys(TOOL_LOGOS)) {
    const source = toolLogoSrc(name);
    assert.ok(source, name);
    assert.equal(existsSync(`public${source}`), true, `${name}: ${source}`);
  }
});

test("les nouveautés sont groupées par mois de Paris et gardent leur ordre", () => {
  const groups = groupVideosByMonth([
    { video_id: "A", title: "A", published_at: "2026-10-20T10:00:00Z" },
    { video_id: "B", title: "B", published_at: "2026-10-02T10:00:00Z" },
    { video_id: "C", title: "C", published_at: "2026-09-20T10:00:00Z" },
  ]);
  assert.deepEqual(groups.map((group) => group.label), ["Octobre 2026", "Septembre 2026"]);
  assert.deepEqual(groups[0].videos.map((video) => video.video_id), ["A", "B"]);
});

test("Aujourd'hui reprend les chapitres en cours, texte et vidéo, puis la suite d'un chapitre fini", () => {
  const none = new Set<string>();
  const rows = [
    { section_id: "video-5-s3", position_seconds: 42, completed: false, updated_at: "2026-10-20T10:00:00Z" },
    { section_id: "texte:fondations:vente", position_seconds: 420, completed: false, updated_at: "2026-10-22T10:00:00Z" },
    { section_id: "texte:bloc:b1-s1", position_seconds: 1000, completed: true, updated_at: "2026-10-21T10:00:00Z" },
    { section_id: "texte:bloc:b1-s3", position_seconds: 5, completed: false, updated_at: "2026-10-23T10:00:00Z" },
    { section_id: "absent", position_seconds: 4, completed: false, updated_at: "2026-10-23T10:00:00Z" },
  ];
  const videos = [{ id: "video-5-s3", blocId: "5", position: 3, title: "Vidéo du bloc", durationSeconds: 600, thumbnail: null, tierRequired: "preview" as const }];
  const full = buildContinueRail(rows, "full", none, new Map([["video-5-s3", 600]]), videos);
  assert.deepEqual(full.map((item) => item.id), ["reprendre:fondations:vente", "suivre:bloc:b1-s2", "reprendre:bloc:video-5-s3"]);
  assert.equal(full[0].href, "/beginner/vente?mode=text");
  assert.equal(full[0].progress, 0.42);
  assert.equal(full[1].href, "/blocs/1/lire?chapter=b1-s2");
  assert.equal(full[2].href, "/blocs/5?video=3");
  assert.equal(blocIdFromDisplayNumber(Number(full[2].heroNumber)), videos[0].blocId);
  assert.equal(full[2].progress, 0.07);
  assert.deepEqual(buildContinueRail(rows, "beginner", none, new Map(), videos).map((item) => item.id), ["reprendre:fondations:vente", "suivre:bloc:b1-s2", "reprendre:bloc:video-5-s3"]);
  assert.deepEqual(buildContinueRail(rows, "free", none, new Map(), videos), []);
  assert.deepEqual(buildContinueRail([], "full", none, new Map(), videos), []);
  assert.deepEqual(buildContinueRail(rows.slice(2, 3), "full", new Set(["b1-s2"]), new Map(), videos), []);
});

test("navigation et pages exposent les liens, accès et états attendus sans ancien libellé", async () => {
  const [nav, nouveautes, searchRoute] = await Promise.all([
    Promise.all([readFile("components/NavBar.tsx", "utf8"), readFile("components/da/MemberTabbar.tsx", "utf8")]).then((files) => files.join("\n")),
    readFile("components/da/NouveautesView.tsx", "utf8"),
    readFile("app/api/search/route.ts", "utf8"),
  ]);
  for (const href of ["/dashboard", "/programme", "/skills", "/nouveautes", "/compte", "/checkout", "/dashboard/mcp"]) assert.ok(nav.includes(`href: "${href}"`) || nav.includes(`href="${href}"`), href);
  assert.doesNotMatch(nav, />Tableau de bord</);
  assert.match(nav, /useNouveautesUnseenCount/);
  assert.match(nav, /formatNouveautesBadge/);
  assert.equal(nav.match(/data-testid="nouveautes-badge"/g)?.length, 2);
  assert.doesNotMatch(nav, /unseenCount > 99/);
  assert.match(nouveautes, /feed\.status === "error"/);
  assert.match(nouveautes, /groups\.length === 0/);
  assert.match(searchRoute, /supabase\.auth\.getUser\(\)/);
  assert.match(searchRoute, /status: 401/);
});

test("la navigation anonyme ne propose que des destinations publiques réelles", async () => {
  const publicItems = navItemsFor(false);
  const [home, landingBento, nav, legal, login] = await Promise.all([
    readFile("app/page.tsx", "utf8"),
    readFile("components/da/LandingBento.tsx", "utf8"),
    readFile("components/NavBar.tsx", "utf8"),
    readFile("components/da/LegalPage.tsx", "utf8"),
    readFile("app/login/page.tsx", "utf8"),
  ]);
  assert.deepEqual(publicItems.map(({ label, href }) => ({ label, href })), [
    { label: "Programme", href: "/#contenu" },
    { label: "Skills", href: "/#contenu" },
    { label: "Prix", href: "/#prix" },
  ]);
  for (const { href } of publicItems) {
    assert.ok(href.startsWith("/#"));
    assert.match(`${home}\n${landingBento}`, new RegExp(`id=[{\"]${href.slice(2)}`));
  }
  assert.ok(publicItems.every(({ href }) => !["/dashboard", "/programme", "/skills", "/nouveautes"].includes(href)));
  assert.match(nav, /signedIn \? <button[\s\S]*: <Link[^>]*href="\/login">Se connecter<\/Link>/);

  const legalHeader = legal.match(/<header[\s\S]*?<\/header>/)?.[0] ?? "";
  assert.doesNotMatch(legalHeader, /\/(dashboard|programme|skills|nouveautes)/);
  assert.doesNotMatch(login, /\/(dashboard|programme|skills|nouveautes)/);

  assert.deepEqual(navItemsFor(true).map(({ href }) => href), ["/dashboard", "/programme", "/skills", "/nouveautes", "/ressources"]);
});

test("chaque page portée a un état de chargement, d'erreur et de reprise", async () => {
  const sharedLoading = await readFile("components/ui/PageLoading.tsx", "utf8");
  assert.match(sharedLoading, /aria-busy="true"/);
  for (const route of ["dashboard", "programme", "nouveautes"]) {
    const [loading, error] = await Promise.all([readFile(`app/${route}/loading.tsx`, "utf8"), readFile(`app/${route}/error.tsx`, "utf8")]);
    assert.match(loading, /PageLoading/, route);
    assert.match(error, /reset/, route);
    assert.match(error, /RouteErrorState/, route);
  }
});
