import React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '../constants';

interface ScreenProps extends ViewProps {
  edges?: Array<'top' | 'bottom' | 'left' | 'right'>;
}

export function Screen({ children, edges = ['top', 'left', 'right'], style, ...props }: ScreenProps) {
  return (
    <SafeAreaView edges={edges} style={styles.safe}>
      <View {...props} style={[styles.content, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
});
