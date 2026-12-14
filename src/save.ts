export const key = "fox-bmx-v2";
export type RecordData = { score: number; count: number };
const valid = (n: unknown) =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0 && n < 10000000;
export function decode(raw: string | null) {
  const data = {
    version: 2,
    sound: true,
    music: true,
    results: [] as RecordData[],
  };
  try {
    const v = JSON.parse(raw || "null");
    if (v?.version !== 1 && v?.version !== 2) return data;
    data.music = v.music !== false;
    data.sound = v.sound !== false;
    if (Array.isArray(v.results))
      for (const value of v.results.slice(0, 90)) {
        const result = v.version === 1 ? { score: value, count: 0 } : value;
        if (!valid(result?.score) || !valid(result?.count) || result.count > 60)
          break;
        data.results.push({ score: result.score, count: result.count });
      }
  } catch {
    /* Corrupt data starts a fresh campaign. */
  }
  return data;
}
export function read() {
  try {
    return decode(localStorage.getItem(key));
  } catch {
    return decode(null);
  }
}
export const save = read();
export function write() {
  try {
    localStorage.setItem(key, JSON.stringify(save));
  } catch {
    /* Keep in-memory progress if storage is blocked. */
  }
}
export function complete(id: number, score: number, count: number) {
  if (id > save.results.length) return;
  const best = save.results[id];
  save.results[id] = {
    score: Math.max(best?.score ?? 0, score),
    count: Math.max(best?.count ?? 0, count),
  };
  write();
}
