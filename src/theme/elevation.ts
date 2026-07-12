export const elevation = {
  none: 0,
  raised: 1,
  overlay: 3,
  modal: 6,
} as const;

export type ElevationToken = keyof typeof elevation;
