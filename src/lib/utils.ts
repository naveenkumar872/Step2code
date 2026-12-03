export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/** Formats a number the way Python's print() shows a float. */
export function pyFloat(x: number): string {
  if (Number.isInteger(x)) return x.toFixed(1);
  return String(Number(x.toFixed(4)));
}

/**
 * Display order for answer options, so the right answer is not always in the same place.
 * Numbers stay sorted (1, 2, 3 reads better), and "all/none of the above"-style options keep the written order.
 */
export function mixOrder(options: readonly string[]): number[] {
  const idx = options.map((_, i) => i);
  if (options.some((o) => /\b(above|below|both|none of|all of)\b/i.test(o))) return idx;
  if (options.every((o) => /^-?\d+(\.\d+)?$/.test(o.trim()))) return idx.sort((a, b) => Number(options[a]) - Number(options[b]));
  return shuffle(idx);
}
