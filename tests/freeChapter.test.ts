import test from "node:test";
import assert from "node:assert/strict";
import { FREE_CHAPTER_MAX_SECONDS, freeChapterEnd } from "../lib/freeChapter";

const chapter = (index: number, startSeconds: number) => ({ index, title: `Chapitre ${index}`, startSeconds });

test("le chapitre ouvert s'arrête où commence le deuxième, quel que soit l'ordre reçu", () => {
  assert.equal(freeChapterEnd([chapter(1, 0), chapter(2, 45), chapter(3, 62)]), 45);
  assert.equal(freeChapterEnd([chapter(3, 62), chapter(1, 0), chapter(2, 45)]), 45);
});

test("un chapitrage absent, unique ou trop long n'ouvre rien", () => {
  assert.equal(freeChapterEnd(null), null);
  assert.equal(freeChapterEnd([]), null);
  assert.equal(freeChapterEnd([chapter(1, 0)]), null);
  assert.equal(freeChapterEnd([chapter(1, 0), chapter(2, FREE_CHAPTER_MAX_SECONDS + 1)]), null);
  assert.equal(freeChapterEnd([chapter(1, 10), chapter(2, 45)]), null);
});
