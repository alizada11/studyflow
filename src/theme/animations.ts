export const animationDurations = {
  instant: 100,
  fast: 200,
  normal: 300,
  slow: 500,
} as const;

export const animationEasing = {
  standard: 'cubic-bezier(0.2, 0, 0, 1)',
  emphasized: 'cubic-bezier(0.2, 0, 0, 1)',
  entrance: 'cubic-bezier(0, 0, 0.2, 1)',
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
} as const;

export const animations = {
  durations: animationDurations,
  easing: animationEasing,
} as const;
