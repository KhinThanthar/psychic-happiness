const KEY = "trust-no-one-recent-v2";
export function loadRecentWords(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value)
      ? value.filter((x) => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}
export function rememberWord(id: string, reset?: Set<string>) {
  const old = loadRecentWords();
  const next = [id, ...old.filter((x) => x !== id && !reset?.has(x))];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
}
