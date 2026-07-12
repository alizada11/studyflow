export const breakpoints = {
  compact: 0,
  medium: 600,
  expanded: 840,
  large: 1200,
} as const;

export type BreakpointToken = keyof typeof breakpoints;
