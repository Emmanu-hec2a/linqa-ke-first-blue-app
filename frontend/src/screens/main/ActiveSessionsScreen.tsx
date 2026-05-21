import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AlertTriangle, ChevronLeft, LogOut, Monitor, Smartphone } from 'lucide-react-native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useNavigation } from '@react-navigation/native';

const initialSessions = [
  { id: 'chrome', device: 'Chrome on Windows', detail: 'Nairobi, KE · 2 days ago' },
  { id: 'firefox', device: 'Firefox on MacOS', detail: 'Nairobi, KE · 5 days ago' },
];

export function ActiveSessionsScreen() {
  const navigation = useNavigation<any>();
  const [sessions, setSessions] = useState(initialSessions);
  const [confirmation, setConfirmation] = useState('');

  const removeSession = (id: string) => {
    setSessions((current) => current.filter((session) => session.id !== id));
  };

  const confirmLogout = (session: typeof initialSessions[number]) => {
    Alert.alert('Log out this session?', session.detail.replace(' · 2 days ago', '').replace(' · 5 days ago', ''), [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => removeSession(session.id) },
    ]);
  };

  const logoutAll = () => {
    Alert.alert('Log out all other sessions?', 'This keeps your current phone signed in.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          setSessions([]);
          setConfirmation('All other sessions logged out');
        },
      },
    ]);
  };

  return (
    <Screen>
      <AppHeader
        title="Active sessions"
        subtitle="Devices logged into your account"
        left={<IconButton icon={ChevronLeft} color={Colors.text} onPress={() => navigation.goBack()} />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.banner}>
          <AlertTriangle color="#E8A838" size={18} />
          <AppText variant="muted" style={styles.bannerText}>
            If you see a session you don't recognise, log it out immediately and change your two-step verification PIN.
          </AppText>
        </View>

        <AppText variant="label" style={styles.sectionLabel}>Current device</AppText>
        <View style={styles.section}>
          <CurrentDevice />
        </View>

        <AppText variant="label" style={styles.sectionLabel}>Other sessions</AppText>
        <View style={styles.section}>
          {sessions.length ? (
            sessions.map((session, index) => (
              <React.Fragment key={session.id}>
                <SessionRow session={session} onLogout={() => confirmLogout(session)} />
                {index < sessions.length - 1 ? <Divider /> : null}
              </React.Fragment>
            ))
          ) : (
            <View style={styles.emptyRow}>
              <AppText variant="muted">No other sessions</AppText>
            </View>
          )}
        </View>

        <Pressable style={({ pressed }) => [styles.logoutAllButton, pressed && styles.pressed]} onPress={logoutAll}>
          <AppText variant="label" style={styles.logoutAllText}>Log out all other sessions</AppText>
        </Pressable>
        {confirmation ? <AppText style={styles.confirmation}>{confirmation}</AppText> : null}
      </ScrollView>
    </Screen>
  );
}

function CurrentDevice() {
  return (
    <View style={styles.row}>
      <View style={styles.tealIcon}><Smartphone color={Colors.accent} size={20} /></View>
      <View style={styles.rowText}>
        <AppText style={styles.deviceName}>Samsung Galaxy A54</AppText>
        <AppText style={styles.deviceDetail}>Nairobi, KE · Active now</AppText>
      </View>
      <View style={styles.currentPill}><AppText style={styles.currentText}>This device</AppText></View>
    </View>
  );
}

function SessionRow({ session, onLogout }: { session: typeof initialSessions[number]; onLogout: () => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.iconBox}><Monitor color={Colors.muted} size={20} /></View>
      <View style={styles.rowText}>
        <AppText style={styles.deviceName}>{session.device}</AppText>
        <AppText style={styles.deviceDetail}>{session.detail}</AppText>
      </View>
      <IconButton icon={LogOut} color={Colors.danger} onPress={onLogout} />
    </View>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, paddingBottom: 100 },
  banner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: Colors.surface2,
    borderLeftWidth: 2,
    borderLeftColor: '#E8A838',
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  bannerText: { flex: 1, fontSize: 12, lineHeight: 17 },
  sectionLabel: {
    color: Colors.accent,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 12,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  row: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  tealIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F3D2B',
  },
  rowText: { flex: 1, minWidth: 0 },
  deviceName: { color: Colors.text, fontSize: 14, lineHeight: 18, fontWeight: '600' },
  deviceDetail: { color: Colors.muted, fontSize: 12, lineHeight: 16, marginTop: 2 },
  currentPill: { borderRadius: 14, paddingHorizontal: Spacing.sm, paddingVertical: 4, backgroundColor: '#0F3D2B' },
  currentText: { color: Colors.accent, fontSize: 10, lineHeight: 13, fontWeight: '800' },
  emptyRow: { minHeight: 64, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, backgroundColor: Colors.border, marginLeft: 68 },
  logoutAllButton: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: Colors.surface2 },
  logoutAllText: { color: Colors.danger },
  confirmation: { color: Colors.accent, textAlign: 'center', marginTop: Spacing.md, fontWeight: '800' },
});
