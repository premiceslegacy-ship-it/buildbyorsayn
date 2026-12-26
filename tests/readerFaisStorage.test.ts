import assert from "node:assert/strict";
import test from "node:test";
import { faisKey, loadFais, saveFais } from "../components/reader/faisStorage";

test("la checklist survit à la réouverture et reste propre à chaque membre, chapitre et liste", () => {
  const data = new Map<string, string>();
  const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
  saveFais(storage, faisKey("a", "b1-s1", 1)!, [false, true, true]);
  assert.deepEqual(loadFais(storage, faisKey("a", "b1-s1", 1)!, 3), [false, true, true]);
  assert.equal(loadFais(storage, faisKey("b", "b1-s1", 1)!, 3), null);
  assert.equal(loadFais(storage, faisKey("a", "b1-s2", 1)!, 3), null);
  assert.equal(loadFais(storage, faisKey("a", "b1-s1", 2)!, 3), null);
  assert.equal(faisKey(undefined, "b1-s1", 1), null);
});