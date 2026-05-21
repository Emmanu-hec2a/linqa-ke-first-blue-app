import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { CheckCircle, ChevronLeft, CloudUpload, Image, Mail, RefreshCw, Wifi } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useUIStore } from '../../store';

export function ChatBackupScreen() {
  const navigation = useNavigation<any>();
  const backupIncludeMedia = useUIStore((state) => state.backupIncludeMedia);
  const setBackupIncludeMedia = useUIStore((state) => state.setBackupIncludeMedia);
  const backupOver = useUIStore((state) => state.backupOver);
  const setBackupOver = useUIStore((state) => state.setBackupOver);
  const autoBackup = useUIStore((state) => state.autoBackup);
  const setAutoBackup = useUIStore((state) => state.setAutoBackup);
  const [backingUp, setBackingUp] = useState(false);
  const [complete, setComplete] = useState(false);

  const chooseBackupOver = () => {
    Alert.alert('Back up over', 'Choose network preference.', [
      { text: 'Wi-Fi only', onPress: () => setBackupOver('Wi-Fi only') },
      { text: 'Wi-Fi and mobile data', onPress: () => setBackupOver('Wi-Fi and mobile data') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const chooseAutoBackup = () => {
    Alert.alert('Auto backup', 'Choose backup frequency.', [
      { text: 'Daily', onPress: () => setAutoBackup('Daily') },
      { text: 'Weekly', onPress: () => setAutoBackup('Weekly') },
      { text: 'Monthly', onPress: () => setAutoBackup('Monthly') },
      { text: 'Off', onPress: () => setAutoBackup('Off') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const backupNow = () => {
    setComplete(false);
    setBackingUp(true);
    setTimeout(() => {
      setBackingUp(false);
      setComplete(true);
    }, 2000);
  };

  return (
    <Screen>
      <AppHeader
        title="Chat backup"
        subtitle="Back up your messages to Google Drive"
        left={<IconButton icon={ChevronLeft} color={Colors.text} onPress={() => navigation.goBack()} />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statusCard}>
          <View style={styles.cloudIcon}><CloudUpload color={Colors.accent} size={24} /></View>
          <View style={styles.statusMain}>
            <AppText variant="muted">Last backup</AppText>
            <AppText variant="subtitle" style={styles.lastBackup}>Today at 08:14</AppText>
            <AppText variant="muted">23.4 MB · Google Drive</AppText>
          </View>
          <View style={styles.statusPill}><AppText style={styles.statusPillText}>Up to date</AppText></View>
        </View>

        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Backup settings</AppText>
          <BackupRow icon={Mail} title="Google account" subtitle="petniqueue@gmail.com" onPress={() => {}} />
          <Divider />
          <BackupRow icon={Wifi} title="Back up over" subtitle={backupOver} onPress={chooseBackupOver} />
          <Divider />
          <View style={styles.row}>
            <View style={styles.iconBox}><Image color={Colors.accent} size={20} /></View>
            <View style={styles.rowText}>
              <AppText variant="label" style={styles.rowTitle}>Include media</AppText>
              <AppText variant="muted">Photos and videos (uses more space)</AppText>
            </View>
            <Switch
              value={backupIncludeMedia}
              onValueChange={setBackupIncludeMedia}
              trackColor={{ false: Colors.surface2, true: Colors.accent }}
              thumbColor={Colors.text}
            />
          </View>
          <Divider />
          <BackupRow icon={RefreshCw} title="Auto backup" subtitle={autoBackup} onPress={chooseAutoBackup} />
        </View>

        <Pressable style={({ pressed }) => [styles.backupButton, pressed && { opacity: 0.8 }]} onPress={backupNow} disabled={backingUp}>
          {backingUp ? <ActivityIndicator color={Colors.bg} /> : <AppText variant="label" style={styles.backupButtonText}>Back up now</AppText>}
        </Pressable>
        {backingUp ? (
          <AppText style={styles.inlineStatus}>Backing up...</AppText>
        ) : complete ? (
          <View style={styles.completeRow}>
            <CheckCircle color={Colors.accent} size={17} />
            <AppText style={styles.completeText}>Backup complete</AppText>
          </View>
        ) : null}
        <Pressable style={styles.restoreButton}>
          <AppText variant="label" style={styles.restoreText}>Restore from backup</AppText>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

function BackupRow({ icon: Icon, title, subtitle, onPress }: { icon: typeof Mail; title: string; subtitle: string; onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.iconBox}><Icon color={Colors.accent} size={20} /></View>
      <View style={styles.rowText}>
        <AppText variant="label" style={styles.rowTitle}>{title}</AppText>
        <AppText variant="muted">{subtitle}</AppText>
      </View>
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, paddingBottom: 100 },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cloudIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F3D2B',
  },
  statusMain: { flex: 1, minWidth: 0 },
  lastBackup: { marginVertical: 2 },
  statusPill: { borderRadius: 20, backgroundColor: '#0F3D2B', paddingHorizontal: Spacing.sm, paddingVertical: 5 },
  statusPillText: { color: Colors.accent, fontSize: 11, lineHeight: 14, fontWeight: '800' },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    color: Colors.accent,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  row: {
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  pressed: { backgroundColor: Colors.surface2 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  rowText: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 15 },
  divider: { height: 1, backgroundColor: Colors.border, marginLeft: 68 },
  backupButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backupButtonText: { color: '#fff' },
  inlineStatus: { textAlign: 'center', color: Colors.muted, marginTop: Spacing.md },
  completeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs, marginTop: Spacing.md },
  completeText: { color: Colors.accent, fontWeight: '800' },
  restoreButton: { alignItems: 'center', paddingVertical: Spacing.lg },
  restoreText: { color: Colors.muted },
});
