import React from 'react';
import { ScrollView, StyleSheet, Switch, View, Pressable, Alert } from 'react-native';
import { ChevronLeft, Fingerprint, Lock, ShieldCheck, Watch } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useUIStore } from '../../store';

export function SecurityLockScreen() {
  const navigation = useNavigation<any>();
  const appLock = useUIStore((state) => state.appLock);
  const setAppLock = useUIStore((state) => state.setAppLock);
  const lockAfter = useUIStore((state) => state.lockAfter);
  const setLockAfter = useUIStore((state) => state.setLockAfter);

  const cycleLockAfter = () => {
    const options: ('immediately' | '1min' | '5min' | '30min')[] = ['immediately', '1min', '5min', '30min'];
    const currentIdx = options.indexOf(lockAfter);
    const nextIdx = (currentIdx + 1) % options.length;
    setLockAfter(options[nextIdx]);
  };

  const formatLockAfter = (val: string) => {
    if (val === 'immediately') return 'Immediately';
    if (val === '1min') return 'After 1 minute';
    if (val === '5min') return 'After 5 minutes';
    return 'After 30 minutes';
  };

  return (
    <Screen>
      <AppHeader
        title="Security & Lock"
        left={<IconButton icon={ChevronLeft} color={Colors.text} onPress={() => navigation.goBack()} />}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroBox}>
          <ShieldCheck size={32} color={Colors.accent} />
          <View style={styles.heroText}>
            <AppText style={styles.heroTitle}>Privacy Guard</AppText>
            <AppText variant="muted">Protect your chats from unauthorized access on this device.</AppText>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.toggleRow}>
            <View style={styles.rowIcon}>
              <Fingerprint color={Colors.accent} size={20} />
            </View>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>App Lock</AppText>
              <AppText variant="muted">Require biometric or PIN to open Mazungumzo</AppText>
            </View>
            <Switch
              value={appLock}
              onValueChange={setAppLock}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={appLock ? Colors.accent : Colors.muted}
            />
          </View>

          {appLock && (
            <>
              <Divider />
              <Pressable
                style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surface2 }]}
                onPress={cycleLockAfter}
              >
                <View style={styles.rowIcon}>
                  <Watch color={Colors.accent} size={20} />
                </View>
                <View style={styles.rowMain}>
                  <AppText style={styles.rowTitle}>Lock Automatically</AppText>
                  <AppText variant="muted">{formatLockAfter(lockAfter)}</AppText>
                </View>
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Extra Security</AppText>
          <Pressable
            style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surface2 }]}
            onPress={() => navigation.navigate('TwoStepVerification')}
          >
            <View style={styles.rowIcon}>
              <Lock color={Colors.accent} size={20} />
            </View>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Two-Step Verification</AppText>
              <AppText variant="muted">Add a PIN for extra account security</AppText>
            </View>
          </Pressable>
        </View>

        <View style={styles.tipBox}>
          <AppText variant="muted" style={styles.tipText}>
            App lock does not hide message content in notifications. You can disable notification previews in the Notifications settings.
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
  heroBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    padding: Spacing.xl,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 16,
  },
  heroText: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.text,
  },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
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
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },
  tipBox: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  tipText: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    opacity: 0.6,
    maxWidth: '85%',
  },
});
