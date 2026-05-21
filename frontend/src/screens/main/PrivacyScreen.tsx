import React from 'react';
import { ScrollView, StyleSheet, Switch, View, Pressable } from 'react-native';
import { ChevronLeft, ChevronRight, Eye, Ghost, Lock, ShieldCheck, Users } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useUIStore } from '../../store';

export function PrivacyScreen() {
  const navigation = useNavigation<any>();
  const readReceipts = useUIStore((state) => state.readReceipts);
  const setReadReceipts = useUIStore((state) => state.setReadReceipts);
  const disappearingMessages = useUIStore((state) => state.disappearingMessages);
  const setDisappearingMessages = useUIStore((state) => state.setDisappearingMessages);
  const lastSeenVisibility = useUIStore((state) => state.lastSeenVisibility);
  const profilePhotoVisibility = useUIStore((state) => state.profilePhotoVisibility);
  const statusVisibility = useUIStore((state) => state.statusVisibility);
  const setLastSeenVisibility = useUIStore((state) => state.setLastSeenVisibility);
  const setProfilePhotoVisibility = useUIStore((state) => state.setProfilePhotoVisibility);
  const setStatusVisibility = useUIStore((state) => state.setStatusVisibility);

  const cycleVisibility = (value: 'everyone' | 'contacts' | 'nobody') => {
    if (value === 'everyone') return 'contacts';
    if (value === 'contacts') return 'nobody';
    return 'everyone';
  };

  const formatVisibility = (value: 'everyone' | 'contacts' | 'nobody') => {
    if (value === 'everyone') return 'Everyone';
    if (value === 'contacts') return 'My contacts';
    return 'Nobody';
  };

  return (
    <Screen>
      <AppHeader
        title="Privacy"
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.infoBox}>
          <ShieldCheck size={24} color={Colors.accent} />
          <AppText style={styles.infoText}>
            Your privacy is our priority. These settings control who can see your activity and how your messages are handled.
          </AppText>
        </View>

        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Visibility</AppText>
          <PrivacyRow
            icon={Eye}
            title="Last seen"
            value={formatVisibility(lastSeenVisibility)}
            onPress={() => setLastSeenVisibility(cycleVisibility(lastSeenVisibility))}
          />
          <Divider />
          <PrivacyRow
            icon={Users}
            title="Profile photo"
            value={formatVisibility(profilePhotoVisibility)}
            onPress={() => setProfilePhotoVisibility(cycleVisibility(profilePhotoVisibility))}
          />
          <Divider />
          <PrivacyRow
            icon={Lock}
            title="Status updates"
            value={formatVisibility(statusVisibility)}
            onPress={() => setStatusVisibility(cycleVisibility(statusVisibility))}
          />
        </View>

        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Messaging</AppText>
          <View style={styles.toggleRow}>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Read receipts</AppText>
              <AppText variant="muted" style={styles.rowDesc}>
                If turned off, you won't send or receive Read receipts.
              </AppText>
            </View>
            <Switch
              value={readReceipts}
              onValueChange={setReadReceipts}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={readReceipts ? Colors.accent : Colors.muted}
            />
          </View>
          <Divider />
          <View style={styles.toggleRow}>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Disappearing messages</AppText>
              <AppText variant="muted" style={styles.rowDesc}>
                New messages will disappear from this device after 24 hours.
              </AppText>
            </View>
            <Switch
              value={disappearingMessages}
              onValueChange={setDisappearingMessages}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={disappearingMessages ? Colors.accent : Colors.muted}
            />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Blocked</AppText>
          <Pressable
            style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surface2 }]}
            onPress={() => {}}
          >
            <Ghost size={20} color={Colors.danger} />
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Blocked contacts</AppText>
              <AppText variant="muted">0 contacts</AppText>
            </View>
            <ChevronRight size={18} color={Colors.muted} />
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

function PrivacyRow({ icon: Icon, title, value, onPress }: { icon: any, title: string, value: string, onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surface2 }]} onPress={onPress}>
      <Icon size={20} color={Colors.accent} />
      <View style={styles.rowMain}>
        <AppText style={styles.rowTitle}>{title}</AppText>
      </View>
      <AppText style={styles.valueText}>{value}</AppText>
      <ChevronRight size={18} color={Colors.muted} />
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: {
    paddingBottom: 100,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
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
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: 12,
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
  valueText: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },
});
