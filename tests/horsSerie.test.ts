import assert from "node:assert/strict";
import test from "node:test";
import { blocIdFromDisplayLocation, displayLocationFromBlocId, videoLocationHref, videoLocationLabel } from "../lib/blocCatalog";
import { VIDEO_LOCATION_SCHEMA, isBlocId, tierForBloc } from "../lib/mux/adminLessons";
import { videoNewsUrl } from "../lib/nouveautes/autoNews";

test("le hors-série est un emplacement de vidéo valide, ouvert dès le palier Fondations", () => {
  assert.equal(VIDEO_LOCATION_SCHEMA.safeParse("hors-serie").success, true);
  assert.equal(VIDEO_LOCATION_SCHEMA.safeParse("hors-série").success, false);
  assert.equal(VIDEO_LOCATION_SCHEMA.safeParse("fondations").success, false);
  assert.equal(isBlocId("hors-serie"), true);
  assert.equal(tierForBloc("hors-serie"), "beginner");
  assert.equal(tierForBloc("2"), "full");
});

test("le hors-série garde le même identifiant à l'affichage et en base", () => {
  assert.equal(blocIdFromDisplayLocation("hors-serie"), "hors-serie");
  assert.equal(displayLocationFromBlocId("hors-serie"), "hors-serie");
  assert.equal(displayLocationFromBlocId("protocole"), "protocole");
  for (const id of ["1", "2", "3", "4", "5", "6", "7"]) assert.equal(blocIdFromDisplayLocation(displayLocationFromBlocId(id)!), id);
  assert.equal(displayLocationFromBlocId("hors-serie-x"), null);
});

test("les libellés et les pages du hors-série ne passent jamais par « Bloc »", () => {
  assert.equal(videoLocationLabel("hors-serie"), "Hors-série");
  assert.equal(videoLocationLabel("protocole"), "Protocole");
  assert.equal(videoLocationLabel(4), "Bloc 4");
  assert.equal(videoLocationHref("hors-serie"), "/hors-serie");
  assert.equal(videoLocationHref("protocole"), "/protocole");
  assert.equal(videoLocationHref("4"), "/blocs/4");
  assert.equal(videoNewsUrl("hors-serie", 1), "/hors-serie");
});
