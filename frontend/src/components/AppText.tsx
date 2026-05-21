import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';

import { Colors, FontSizes } from '../constants';

type Variant = 'title' | 'subtitle' | 'body' | 'label' | 'caption' | 'muted';

interface AppTextProps extends TextProps {
  variant?: Variant;
}

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  return <Text {...props} style={[styles.base, styles[variant], style]} />;
}

const styles = StyleSheet.create({
  base: {
    color: Colors.text,
    includeFontPadding: false,
    letterSpacing: 0,
  },
  title: {
    fontSize: FontSizes.xxl,
    fontWeight: '800',
    lineHeight: 28,
  },
  subtitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    lineHeight: 25,
  },
  body: {
    fontSize: FontSizes.md,
    lineHeight: 20,
  },
  label: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    lineHeight: 18,
  },
  caption: {
    fontSize: FontSizes.xs,
    lineHeight: 14,
  },
  muted: {
    color: Colors.muted,
    fontSize: FontSizes.sm,
    lineHeight: 17,
  },
});
