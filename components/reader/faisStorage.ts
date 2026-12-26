export function faisKey(userId: string | undefined, chapterId: string | undefined, index: number) {
  return userId && chapterId ? `build.reader.fais.v1:${encodeURIComponent(userId)}:${encodeURIComponent(chapterId)}:${index}` : null;
}

export function loadFais(storage: Pick<Storage, "getItem">, key: string, count: number): boolean[] | null {
  const values: unknown = JSON.parse(storage.getItem(key) ?? "null");
  return Array.isArray(values) ? Array.from({ length: count }, (_, i) => values[i] === true) : null;
}

export function saveFais(storage: Pick<Storage, "setItem">, key: string, checked: boolean[]) {
  storage.setItem(key, JSON.stringify(checked));
}
