import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { ChevronLeft, Database, Image, Languages, MessageSquare, Type } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useUIStore } from '../../store';
import { useTranslation } from '../../i18n';

export function PreferencesScreen() {
  const navigation = useNavigation<any>();
  const t = useTranslation();

  const lowData = useUIStore((state) => state.isLowDataMode);
  const setLowData = useUIStore((state) => state.setLowDataMode);
  const fontSize = useUIStore((state) => state.fontSize);
  const setFontSize = useUIStore((state) => state.setFontSize);
  const language = useUIStore((state) => state.language);
  const setLanguage = useUIStore((state) => state.setLanguage);
  const chatWallpaper = useUIStore((state) => state.chatWallpaper);
  const setChatWallpaper = useUIStore((state) => state.setChatWallpaper);

  const chooseFontSize = () => {
    Alert.alert(t('font_size'), t('choose_font_size'), [
      { text: t('small'), onPress: () => setFontSize('small') },
      { text: t('medium'), onPress: () => setFontSize('medium') },
      { text: t('large'), onPress: () => setFontSize('large') },
      { text: t('cancel'), style: 'cancel' },
    ]);
  };

  const chooseLanguage = () => {
    Alert.alert(t('language'), t('choose_language'), [
      { text: t('english'), onPress: () => setLanguage('en') },
      { text: t('kiswahili'), onPress: () => setLanguage('sw') },
      { text: t('cancel'), style: 'cancel' },
    ]);
  };

  const chooseWallpaper = () => {
    Alert.alert(t('chat_wallpaper'), t('choose_wallpaper'), [
      { text: t('default'), onPress: () => setChatWallpaper('Default') },
      { text: t('deep_teal'), onPress: () => setChatWallpaper('Deep teal') },
      { text: t('charcoal'), onPress: () => setChatWallpaper('Charcoal') },
      { text: t('cancel'), style: 'cancel' },
    ]);
  };

  return (
    <Screen>
      <AppHeader
        title={t('preferences')}
        left={<IconButton icon={ChevronLeft} color={Colors.text} onPress={() => navigation.goBack()} />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <PreferenceRow icon={MessageSquare} title={t('chats_pref')} body={t('chats_pref_desc')} />
          <Divider />
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={chooseWallpaper}>
            <Image color={Colors.accent} size={20} />
            <View style={styles.rowText}>
              <AppText variant="label" style={styles.rowTitle}>{t('chat_wallpaper')}</AppText>
              <AppText variant="muted">{chatWallpaper}</AppText>
            </View>
          </Pressable>
          <Divider />
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={chooseFontSize}>
            <Type color={Colors.accent} size={20} />
            <View style={styles.rowText}>
              <AppText variant="label" style={styles.rowTitle}>{t('font_size')}</AppText>
              <AppText variant="muted">{fontSize.charAt(0).toUpperCase() + fontSize.slice(1)}</AppText>
            </View>
          </Pressable>
          <Divider />
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={chooseLanguage}>
            <Languages color={Colors.accent} size={20} />
            <View style={styles.rowText}>
              <AppText variant="label" style={styles.rowTitle}>{t('language')}</AppText>
              <AppText variant="muted">{language === 'en' ? t('english') : t('kiswahili')}</AppText>
            </View>
          </Pressable>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <Database color={Colors.accent} size={20} />
            <View style={styles.rowText}>
              <AppText variant="label" style={styles.rowTitle}>{t('low_data_mode')}</AppText>
              <AppText variant="muted">{t('low_data_desc')}</AppText>
            </View>
            <Switch
              value={lowData}
              onValueChange={setLowData}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={lowData ? Colors.accent : Colors.muted}
            />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

function PreferenceRow({ icon: Icon, title, body }: { icon: any; title: string; body: string }) {
  return (
    <View style={styles.row}>
      <Icon color={Colors.accent} size={20} />
      <View style={styles.rowText}>
        <AppText variant="label" style={styles.rowTitle}>{title}</AppText>
        <AppText variant="muted">{body}</AppText>
      </View>
    </View>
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
  row: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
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
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 54,
  },
});
