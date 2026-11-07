export const THEMES = [
  "dark-husqy-purple",
  "dark-aesthetic-gold",
  "light-husqy-purple",
  "light-aesthetic-gold",
] as const;

export type ThemeName = (typeof THEMES)[number];
