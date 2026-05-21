import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Colors, getAvatarColor } from '../constants';
import { AppText } from './AppText';

interface AvatarProps {
  name: string;
  uri?: string | null;
  size?: number;
  online?: boolean;
}

export function Avatar({ name, uri, size = 44, online }: AvatarProps) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: getAvatarColor(name || 'Mazungumzo'),
          },
        ]}
      >
        {uri ? (
          <Image source={{ uri }} style={StyleSheet.absoluteFillObject} />
        ) : (
          <AppText variant="label" style={styles.initials}>
            {initials || 'M'}
          </AppText>
        )}
      </View>
      {online ? <View style={[styles.online, { right: size * 0.02, bottom: size * 0.02 }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: Colors.text,
  },
  online: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.accent,
    borderWidth: 2,
    borderColor: Colors.bg,
  },
});
