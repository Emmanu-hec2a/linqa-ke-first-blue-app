import React from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Switch, View } from 'react-native';
import {
  Bell,
  Database,
  LogOut,
  Moon,
  ShieldCheck,
  UserRound,
  ChevronRight,
  HelpCircle,
  MessageSquare,
  Key,
  Wallet,
  Users,
  ShieldAlert,
  ShoppingBag,
  TrendingUp,
  UserPlus
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, Avatar, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useAuthStore, useUIStore } from '../../store';

export function SettingsScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const lowData = useUIStore((state) => state.isLowDataMode);
  const setLowData = useUIStore((state) => state.setLowDataMode);

  const inviteFriend = async () => {
    await Share.share({
      message:
        'Join me on Mazungumzo, a fast ad-free messaging app built for Kenya: https://mazungumzo.app',
    });
  };

  const confirmLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of Mazungumzo?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <Screen>
      <AppHeader title="Settings" subtitle="The future of Kenyan connection" large />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <Pressable
          style={styles.section}
          onPress={() => navigation.navigate('EditProfile')}
        >
          <View style={styles.profile}>
            <View style={styles.avatarWrap}>
              <Avatar name={user?.name || 'Mazungumzo'} uri={user?.avatar} size={64} online />
            </View>
            <View style={styles.profileText}>
              <AppText variant="subtitle" style={styles.profileName} numberOfLines={1}>
                {user?.name || 'Mazungumzo user'}
              </AppText>
              <AppText variant="muted" style={styles.profilePhone} numberOfLines={1}>
                {user?.phone || '+254'}
              </AppText>
            </View>
            <IconButton
              icon={UserRound}
              color={Colors.accent}
              variant="tonal"
              onPress={() => navigation.navigate('EditProfile')}
            />
          </View>
        </Pressable>

        {/* ── Wealth & Trust (UNIQUE) ────────────────────────────────── */}
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Wealth & Trust</AppText>
          <SettingRow
            icon={Wallet}
            title="Mazungumzo Pay"
            body="Wallet, M-PESA link, Escrow history"
            onPress={() => navigation.navigate('Wallet')}
          />
          <Divider />
          <SettingRow
            icon={ShoppingBag}
            title="Marketplace"
            body="Buying, selling, trusted ratings"
            onPress={() => navigation.navigate('Marketplace')}
          />
        </View>

        {/* ── Community & Governance (UNIQUE) ─────────────────────────── */}
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Community</AppText>
          <SettingRow
            icon={TrendingUp}
            title="Chama Hub"
            body="Managed micro-savings & group funds"
            onPress={() => navigation.navigate('Chamas')}
          />
          <Divider />
          <SettingRow
            icon={Users}
            title="Neighborhood"
            body="Estates, apartments & local voting"
            onPress={() => navigation.navigate('Neighborhood')}
          />
        </View>

        {/* ── Safety & Privacy ───────────────────────────────────────── */}
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Safety & Security</AppText>
          <SettingRow
            icon={ShieldAlert}
            title="AI Safety Center"
            body="Scam protection & trusted contacts"
            onPress={() => navigation.navigate('SafetyCenter')}
          />
          <Divider />
          <SettingRow
            icon={ShieldCheck}
            title="Privacy"
            body="Block contacts, disappearing messages"
            onPress={() => navigation.navigate('Privacy')}
          />
          <Divider />
          <SettingRow
            icon={Key}
            title="Account"
            body="Security, change number, info"
            onPress={() => navigation.navigate('Account')}
          />
          <Divider />
          <SettingRow
            icon={Key}
            title="Security & Lock"
            body="App lock, sessions, two-step PIN"
            onPress={() => navigation.navigate('SecurityLock')}
          />
        </View>

        {/* ── App Preferences ────────────────────────────────────────── */}
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Preferences</AppText>
          <SettingRow
            icon={MessageSquare}
            title="Chats"
            body="Backup, wallpaper, history"
            onPress={() => navigation.navigate('Preferences')}
          />
          <Divider />
          <SettingRow
            icon={Database}
            title="Storage"
            body="Manage cached media"
            onPress={() => navigation.navigate('StorageManager')}
          />
          <Divider />
          <SettingRow
            icon={Database}
            title="Chat backup"
            body="Google Drive backup and restore"
            onPress={() => navigation.navigate('ChatBackup')}
          />
          <Divider />
          <SettingRow
            icon={Bell}
            title="Notifications"
            body="Alerts, sounds, priority"
            onPress={() => navigation.navigate('Notifications')}
          />
          <Divider />
          <SettingRow
            icon={Moon}
            title="Appearance"
            body="Dark mode, font size, language"
            onPress={() => navigation.navigate('Appearance')}
          />
          <Divider />
          <SettingRow
            icon={MessageSquare}
            title="Language"
            body="English, Kiswahili"
            onPress={() => navigation.navigate('Language')}
          />
        </View>

        {/* Data & Storage */}
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.rowIcon}>
              <Database color={Colors.accent} size={20} strokeWidth={2.5} />
            </View>
            <View style={styles.rowText}>
              <AppText variant="label" style={styles.rowTitle}>Low data mode</AppText>
              <AppText variant="muted" style={styles.rowSubtitle}>Ultra-efficient Kenyan networks</AppText>
            </View>
            <Switch
              value={lowData}
              onValueChange={setLowData}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={lowData ? Colors.accent : Colors.muted}
            />
          </View>
        </View>

        {/* Help & Invite Section */}
        <View style={styles.section}>
          <SettingRow
            icon={HelpCircle}
            title="Help"
            body="Help center, contact us, policy"
            onPress={() => navigation.navigate('Help')}
          />
          <Divider />
          <SettingRow
            icon={UserPlus}
            title="Invite a friend"
            body="Spread the word about Mazungumzo"
            onPress={inviteFriend}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={confirmLogout}
          style={({ pressed }) => [
            styles.logout,
            pressed && { opacity: 0.7, backgroundColor: 'rgba(240, 92, 92, 0.1)' }
          ]}
        >
          <LogOut color={Colors.danger} size={20} strokeWidth={2.5} />
          <AppText variant="label" style={styles.logoutText}>
            Log out
          </AppText>
        </Pressable>

        <View style={styles.footerInfo}>
          <AppText variant="muted" style={styles.versionText}>Mazungumzo · Kenyan Legacy</AppText>
          <AppText variant="muted" style={styles.versionText}>v0.2.0 (Premium Beta)</AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}

function SettingRow({
  icon: Icon,
  title,
  body,
  onPress,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={styles.rowIcon}>
        <Icon color={Colors.accent} size={20} strokeWidth={2.5} />
      </View>
      <View style={styles.rowText}>
        <AppText variant="label" style={styles.rowTitle}>{title}</AppText>
        <AppText variant="muted" style={styles.rowSubtitle}>{body}</AppText>
      </View>
      <ChevronRight size={18} color={Colors.muted} style={{ opacity: 0.5 }} />
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 140, // Space for floating bar
  },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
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
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  avatarWrap: {
    padding: 4,
    borderRadius: 40,
    backgroundColor: Colors.surface2,
  },
  profileText: {
    flex: 1,
    minWidth: 0,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
  },
  profilePhone: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  row: {
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  pressed: {
    backgroundColor: Colors.surface2,
  },
  rowIcon: {
    width: 44,
    height: 44,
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
    fontWeight: '700',
  },
  rowSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 76, // Align with text
  },
  logout: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(240, 92, 92, 0.2)',
  },
  logoutText: {
    color: Colors.danger,
    fontSize: 16,
    fontWeight: '800',
  },
  footerInfo: {
    alignItems: 'center',
    marginTop: Spacing.xl,
    gap: 4,
  },
  versionText: {
    fontSize: 12,
    opacity: 0.6,
  },
});
