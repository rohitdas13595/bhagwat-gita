/** Distinct vibrant hues — one per chapter (1–18). */
export const CHAPTER_VIBRANT: readonly string[] = [
  "#FF5C7A",
  "#FF6B35",
  "#FFB020",
  "#FFE066",
  "#94D82D",
  "#51CF66",
  "#20C997",
  "#22B8CF",
  "#339AF0",
  "#5C7CFA",
  "#748FFC",
  "#845EF7",
  "#CC5DE8",
  "#E599F7",
  "#F06595",
  "#FF8FAB",
  "#00D9FF",
  "#7CFF6B",
];

export const CONCEPT_VIBRANT: Record<string, string> = {
  bhagavad_gita: "#FFD43B",
  krishna: "#A87FFB",
  arjuna: "#339AF0",
  karma_yoga: "#51CF66",
  buddhi_yoga: "#22B8CF",
  dhyana_yoga: "#5C7CFA",
  bhakti: "#FF6B9D",
  three_modes: "#FF922B",
  atman: "#63E6BE",
  dharma: "#94D82D",
  renunciation: "#845EF7",
  kurukshetra: "#FF8787",
  vishvarupa: "#00D9FF",
};

export function chapterVibrantColor(chapterId: number): string {
  const idx = Math.max(0, Math.min(17, chapterId - 1));
  return CHAPTER_VIBRANT[idx] ?? CHAPTER_VIBRANT[0];
}

export function conceptVibrantColor(conceptId: string): string {
  return CONCEPT_VIBRANT[conceptId] ?? "#A87FFB";
}

export function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");
  const h = hex.replace("#", "");
  if (h.length === 3) {
    const [r, g, b] = h.split("");
    return `#${r}${r}${g}${g}${b}${b}${a}`;
  }
  return `#${h.slice(0, 6)}${a}`;
}