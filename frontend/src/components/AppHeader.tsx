import React from 'react';
import { StyleSheet, View, Pressable } from 'react-native';

import { Colors, Spacing } from '../constants';
import { AppText } from './AppText';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  decorative?: boolean;
  large?: boolean;
  transparent?: boolean;
  onPressTitle?: () => void;
}

export function AppHeader({
  title,
  subtitle,
  left,
  right,
  decorative = true,
  large = false,
  transparent = false,
  onPressTitle,
}: AppHeaderProps) {
  return (
    <View style={[
      styles.wrap,
      large && styles.large,
      transparent && styles.transparent
    ]}>
      {decorative && !transparent && (
        <View style={styles.decoration} pointerEvents="none">
          <View style={styles.blob} />
        </View>
      )}
      {left ? <View style={styles.left}>{left}</View> : null}
      <Pressable
        style={styles.titleWrap}
        onPress={onPressTitle}
        disabled={!onPressTitle}
      >
        <AppText variant="title" style={styles.title} numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="muted" style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </Pressable>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.bg,
    overflow: 'hidden',
  },
  transparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  large: {
    minHeight: 100,
    paddingTop: Spacing.xl,
  },
  decoration: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
  },
  blob: {
    position: 'absolute',
    top: -40,
    right: -20,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.accent,
    opacity: 0.08,
  },
  left: {
    marginRight: Spacing.sm,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: -2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
});
