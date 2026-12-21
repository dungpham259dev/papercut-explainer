import data from './timing.json';

export type Beat = {id: string; text: string; start: number; end: number; words: {w: string; t: number}[]};
export const BEATS: Beat[] = data.beats;
export const TOTAL: number = data.total;

const tokens = (text: string): string[] => text.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}_]+/gu) ?? [];

export const beat = (id: string): Beat => {
  const found = BEATS.find((b) => b.id === id);
  if (!found) throw new Error(`No paragraph ${id}`);
  return found;
};

export const at = (id: string, phrase?: string, nth = 1): number => {
  const b = beat(id);
  if (!phrase) return b.start;
  const want = tokens(phrase);
  const hits = b.words.filter((_, i) => want.every((w, k) => b.words[i + k]?.w === w));
  if (!hits[nth - 1]) throw new Error(`"${phrase}" (${nth}) is not in ${id}`);
  return hits[nth - 1].t;
};
