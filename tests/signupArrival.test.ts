import assert from "node:assert/strict";
import test from "node:test";
import { decodeArrival, encodeArrival, readArrival } from "../lib/signupArrival";

const le = new Date("2026-12-25T10:00:00Z");
const arrive = (url: string, referrer = "") => readArrival(new URL(url, "https://buildbyorsayn.com"), referrer, le);

test("l'étiquette du lien donne le réseau et le contenu", () => {
  assert.deepEqual(arrive("/?utm_source=tiktok&utm_content=v-12ab34cd"), { reseau: "tiktok", contenu: "v-12ab34cd", page: "/", hote: null, le: "2026-12-25" });
  assert.equal(arrive("/ressources?s=yt").reseau, "youtube");
});

test("sans étiquette, le site d'où l'on vient parle ; notre propre site ne compte pas", () => {
  assert.equal(arrive("/", "https://l.instagram.com/x").reseau, "instagram");
  assert.equal(arrive("/", "https://www.google.fr/").reseau, "google");
  assert.deepEqual([arrive("/", "https://blog.exemple.fr/a").reseau, arrive("/", "https://blog.exemple.fr/a").hote], ["autre", "blog.exemple.fr"]);
  assert.equal(arrive("/login", "https://www.buildbyorsayn.com/").reseau, "direct");
});

test("la référence tient dans ce que Stripe accepte et se relit à l'identique", () => {
  const longue = arrive(`/${"a".repeat(80)}?utm_source=${"s".repeat(40)}&utm_content=${"Vidéo n°12 / été ".repeat(6)}`, "https://un-nom-de-domaine-vraiment-tres-long.exemple.fr/");
  const reference = encodeArrival(longue)!;
  assert.match(reference, /^[A-Za-z0-9_-]{1,200}$/);
  assert.deepEqual(decodeArrival(reference), longue);
  assert.deepEqual(arrive(`/login?arrivee=${reference}`, "https://www.google.fr/"), longue);
});

test("un identifiant de compte ou une valeur étrangère n'est jamais lu comme une arrivée", () => {
  for (const valeur of [null, "", "7f3e351d-1ca4-4151-8e34-83e81774e10e", "a_", "a_!!!", `a_${btoa("x~y~z")}`, `a_${btoa("tiktok~~javascript:~~2026-12-25")}`]) assert.equal(decodeArrival(valeur), null);
});
