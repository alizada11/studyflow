export const fontFamily = {
  regular: 'Inter',
  medium: 'Inter',
  semibold: 'Inter',
  bold: 'Inter',
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const typography = {
  displayLarge: {
    fontFamily: fontFamily.bold,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: fontWeight.bold,
    letterSpacing: 0,
  },
  displayMedium: {
    fontFamily: fontFamily.bold,
    fontSize: 34,
    lineHeight: 42,
    fontWeight: fontWeight.bold,
    letterSpacing: 0,
  },
  h1: {
    fontFamily: fontFamily.bold,
    fontSize: 30,
    lineHeight: 38,
    fontWeight: fontWeight.bold,
    letterSpacing: 0,
  },
  h2: {
    fontFamily: fontFamily.semibold,
    fontSize: 26,
    lineHeight: 34,
    fontWeight: fontWeight.semibold,
    letterSpacing: 0,
  },
  h3: {
    fontFamily: fontFamily.semibold,
    fontSize: 22,
    lineHeight: 30,
    fontWeight: fontWeight.semibold,
    letterSpacing: 0,
  },
  title: {
    fontFamily: fontFamily.semibold,
    fontSize: 18,
    lineHeight: 26,
    fontWeight: fontWeight.semibold,
    letterSpacing: 0,
  },
  subtitle: {
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeight.medium,
    letterSpacing: 0,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeight.regular,
    letterSpacing: 0,
  },
  bodySmall: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeight.regular,
    letterSpacing: 0,
  },
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeight.regular,
    letterSpacing: 0,
  },
  button: {
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: fontWeight.semibold,
    letterSpacing: 0,
  },
  overline: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: fontWeight.semibold,
    letterSpacing: 0.5,
  },
} as const;

export type TypographyToken = keyof typeof typography;
