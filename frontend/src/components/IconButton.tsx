import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { Colors } from '../constants';

interface IconButtonProps {
  icon: LucideIcon;
  onPress?: () => void;
  color?: string;
  size?: number;
  style?: ViewStyle;
  variant?: 'ghost' | 'filled' | 'tonal';
  accessibilityLabel?: string;
  disabled?: boolean;
}

export function IconButton({
  icon: Icon,
  onPress,
  color = Colors.text,
  size = 21,
  style,
  variant = 'ghost',
  accessibilityLabel,
  disabled = false,
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Icon
        color={disabled ? Colors.muted : color}
        size={size}
        strokeWidth={2.2}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  filled: {
    backgroundColor: Colors.accent,
  },
  tonal: {
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.38,
  },
});