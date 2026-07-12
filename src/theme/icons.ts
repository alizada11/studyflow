export const iconSizes = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

export const iconStrokeWidth = {
  regular: 2,
  strong: 2.25,
} as const;

export const icons = {
  sizes: iconSizes,
  strokeWidth: iconStrokeWidth,
} as const;

export type IconSizeToken = keyof typeof iconSizes;
