import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ChevronLeft, Info } from 'lucide-react-native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useNavigation } from '@react-navigation/native';
import { useUIStore } from '../../store';

export function LanguageScreen() {
  const navigation = useNavigation<any>();
  const language = useUIStore((state) => state.language);
  const setLanguage = useUIStore((state) => state.setLanguage);
  const [showSwahiliBanner, setShowSwahiliBanner] = useState(language === 'sw');

  const selectLanguage = (value: 'en' | 'sw') => {
    setLanguage(value);
    setShowSwahiliBanner(value === 'sw');
  };

  return (
    <Screen>
      <AppHeader
        title="Language"
        subtitle="App display language"
        left={<IconButton icon={ChevronLeft} color={Colors.text} onPress={() => navigation.goBack()} />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <LanguageRow
            title="English"
            subtitle="Currently active"
            selected={language === 'en'}
            onPress={() => selectLanguage('en')}
          />
          <Divider />
          <LanguageRow
            title="Kiswahili"
            subtitle="Iliyounganishwa kikamilifu"
            selected={language === 'sw'}
            onPress={() => selectLanguage('sw')}
          />
        </View>

        <View style={styles.banner}>
          <Info color={Colors.accent} size={18} strokeWidth={2.4} />
          <AppText variant="muted" style={styles.bannerText}>
            Language changes apply instantly to the entire app interface.
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}

function LanguageRow({
  title,
  subtitle,
  selected,
  onPress,
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.rowText}>
        <AppText variant="label" style={styles.rowTitle}>{title}</AppText>
        <AppText variant="muted">{subtitle}</AppText>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  row: {
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  pressed: {
    backgroundColor: Colors.surface2,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 16,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.bg,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: Spacing.lg,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.surface2,
    borderLeftWidth: 2,
    borderLeftColor: Colors.accent,
    borderRadius: 12,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  bannerText: {
    flex: 1,
    lineHeight: 18,
  },
});
