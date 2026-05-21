import React from 'react';
import { ScrollView, StyleSheet, Switch, View, Pressable } from 'react-native';
import { ChevronLeft, ChevronRight, Image, Moon, Sun, Type } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useUIStore } from '../../store';

export function AppearanceScreen() {
  const navigation = useNavigation<any>();
  const isDarkMode = useUIStore((state) => state.isDarkMode);
  const setDarkMode = useUIStore((state) => state.setDarkMode);
  const fontSize = useUIStore((state) => state.fontSize);
  const chatWallpaper = useUIStore((state) => state.chatWallpaper);

  return (
    <Screen>
      <AppHeader
        title="Appearance"
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Theme</AppText>
          <View style={styles.toggleRow}>
            <View style={styles.rowIcon}>
              {isDarkMode ? <Moon size={20} color={Colors.accent} /> : <Sun size={20} color={Colors.accent} />}
            </View>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Dark Mode</AppText>
              <AppText variant="muted" style={styles.rowDesc}>
                Optimized for OLED screens and low-light environments.
              </AppText>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={isDarkMode ? Colors.accent : Colors.muted}
            />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Personalization</AppText>
          <Pressable style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surface2 }]}>
            <Image size={20} color={Colors.accent} />
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Chat Wallpaper</AppText>
              <AppText variant="muted">{chatWallpaper}</AppText>
            </View>
            <ChevronRight size={18} color={Colors.muted} />
          </Pressable>
          <Divider />
          <Pressable style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surface2 }]}>
            <Type size={20} color={Colors.accent} />
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Font Size</AppText>
              <AppText variant="muted">{fontSize[0].toUpperCase() + fontSize.slice(1)}</AppText>
            </View>
            <ChevronRight size={18} color={Colors.muted} />
          </Pressable>
        </View>

        <View style={styles.infoSection}>
          <AppText variant="muted" style={styles.infoText}>
            System-wide dark mode helps reduce eye strain and saves battery on OLED devices.
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: {
    paddingBottom: 100,
  },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    fontSize: 12,
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: 12,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: 12,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowMain: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  rowDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },
  infoSection: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  infoText: {
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 18,
    maxWidth: '80%',
  },
});
