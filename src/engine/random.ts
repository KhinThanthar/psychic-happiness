export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1)
    throw new Error("Invalid random range");
  if (globalThis.crypto?.getRandomValues) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buffer = new Uint32Array(1);
    let value = 0;
    do {
      globalThis.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % max;
  }
  return Math.floor(Math.random() * max);
}
export function fisherYates<T>(items: T[]): T[] {
  const copy = [...items];
  // Draw from every remaining seat, including the current one.
  for (let i = 0; i < copy.length - 1; i++) {
    const j = i + randomInt(copy.length - i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
