/**
 * Typography System
 * Font: DM Sans (from Google Fonts)
 * Scale: 11 / 12 / 13 / 14 / 17 / 20 / 22px
 */

export const FontSizes = {
  xs: 11,    // Extra small captions
  sm: 12,    // Small labels
  base: 13,  // Base body text
  md: 14,    // Medium body
  lg: 17,    // Large body
  xl: 20,    // Extra large headings
  xxl: 22,   // Extra extra large headings
} as const;

export const FontFamily = {
  regular: 'DMSans-Regular',
  medium: 'DMSans-Medium',
  bold: 'DMSans-Bold',
} as const;

export const LineHeights = {
  tight: 1.2,
  normal: 1.4,
  relaxed: 1.6,
} as const;

// Predefined text styles
export const Typography = {
  h1: {
    fontSize: FontSizes.xxl,
    fontFamily: FontFamily.bold,
    lineHeight: LineHeights.tight,
  },
  h2: {
    fontSize: FontSizes.xl,
    fontFamily: FontFamily.bold,
    lineHeight: LineHeights.tight,
  },
  body: {
    fontSize: FontSizes.md,
    fontFamily: FontFamily.regular,
    lineHeight: LineHeights.normal,
  },
  bodySmall: {
    fontSize: FontSizes.sm,
    fontFamily: FontFamily.regular,
    lineHeight: LineHeights.normal,
  },
  label: {
    fontSize: FontSizes.base,
    fontFamily: FontFamily.medium,
    lineHeight: LineHeights.normal,
  },
  caption: {
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.regular,
    lineHeight: LineHeights.tight,
  },
} as const;
