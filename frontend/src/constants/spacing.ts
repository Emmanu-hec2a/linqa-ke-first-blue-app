/**
 * Spacing System
 * 4px base unit
 */

export const Spacing = {
  xs: 4,    // Extra small
  sm: 8,    // Small
  md: 12,   // Medium
  lg: 16,   // Large
  xl: 20,   // Extra large
  xxl: 24,  // Extra extra large
  xxxl: 32, // Extra extra extra large
} as const;

export type SpacingKey = keyof typeof Spacing;
