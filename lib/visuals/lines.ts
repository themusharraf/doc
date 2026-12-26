/** "2,5-7" -> [2, 5, 6, 7] */
export function parseLines(value: string): number[] {
  return value.split(",").flatMap((part) => {
    const match = /^\s*(\d+)(?:\s*-\s*(\d+))?\s*$/.exec(part);
    const from = Number(match?.[1]);
    const to = Number(match?.[2] ?? match?.[1]);
    if (!match || from < 1 || to < from) throw new Error(`Cannot read line numbers from "${value}"`);
    return Array.from({ length: to - from + 1 }, (_, i) => from + i);
  });
}
