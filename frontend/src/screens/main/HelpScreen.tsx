import React from 'react';
import { Linking, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { ChevronLeft, FileText, Headphones, Mail, MessageCircleQuestion, ShieldCheck } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';

export function HelpScreen() {
  const navigation = useNavigation<any>();

  const invite = async () => {
    await Share.share({
      message:
        'Join me on Mazungumzo, a fast ad-free messaging app built for Kenya: https://mazungumzo.app',
    });
  };

  return (
    <Screen>
      <AppHeader
        title="Help"
        left={<IconButton icon={ChevronLeft} color={Colors.text} onPress={() => navigation.goBack()} />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <MessageCircleQuestion color={Colors.accent} size={28} />
          <View style={styles.heroText}>
            <AppText variant="subtitle">How can we help?</AppText>
            <AppText variant="muted">Get support, read policies, or invite someone to Mazungumzo.</AppText>
          </View>
        </View>

        <View style={styles.section}>
          <HelpRow icon={Headphones} title="Contact support" body="Email the Mazungumzo support team" onPress={() => Linking.openURL('mailto:support@mazungumzo.app')} />
          <Divider />
          <HelpRow icon={FileText} title="Help center" body="FAQs and troubleshooting" onPress={() => Linking.openURL('https://mazungumzo.app/help')} />
          <Divider />
          <HelpRow icon={ShieldCheck} title="Privacy policy" body="How your data is protected" onPress={() => Linking.openURL('https://mazungumzo.app/privacy')} />
          <Divider />
          <HelpRow icon={Mail} title="Invite a friend" body="Share Mazungumzo with contacts" onPress={invite} />
        </View>
      </ScrollView>
    </Screen>
  );
}

function HelpRow({
  icon: Icon,
  title,
  body,
  onPress,
}: {
  icon: typeof Headphones;
  title: string;
  body: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.iconBox}>
        <Icon color={Colors.accent} size={20} strokeWidth={2.4} />
      </View>
      <View style={styles.rowText}>
        <AppText variant="label" style={styles.rowTitle}>{title}</AppText>
        <AppText variant="muted">{body}</AppText>
      </View>
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: {
    paddingBottom: 100,
  },
  hero: {
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  heroText: {
    flex: 1,
  },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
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
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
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
    marginLeft: 74,
  },
});
