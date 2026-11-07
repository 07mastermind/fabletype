export const TIME_MODES = [15, 30, 60, 120] as const;
export type PresetTimeMode = (typeof TIME_MODES)[number];
export type TimeMode = number;
