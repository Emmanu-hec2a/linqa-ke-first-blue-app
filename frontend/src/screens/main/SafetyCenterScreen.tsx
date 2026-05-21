import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, View, Pressable } from 'react-native';
import {
  ChevronLeft,
  ShieldCheck,
  AlertTriangle,
  PhoneOff,
  Lock,
  Search
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';

export function SafetyCenterScreen() {
  const navigation = useNavigation<any>();
  const [scamGuard, setScamGuard] = useState(true);
  const [mediaPrivacy, setMediaPrivacy] = useState(false);

  return (
    <Screen>
      <AppHeader
        title="Safety Center"
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ── Status Banner ── */}
        <View style={styles.statusBanner}>
          <ShieldCheck size={32} color={Colors.accent} />
          <View style={styles.statusMain}>
            <AppText style={styles.statusTitle}>Your account is guarded</AppText>
            <AppText variant="muted" style={styles.statusDesc}>AI analysis is monitoring for "Send money" fraud patterns.</AppText>
          </View>
        </View>

        {/* ── AI Protections ── */}
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>AI Protections</AppText>

          <View style={styles.toggleRow}>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>AI Scam Guard</AppText>
              <AppText variant="muted" style={styles.rowDesc}>Automatically warn about suspicious M-PESA request patterns.</AppText>
            </View>
            <Switch
              value={scamGuard}
              onValueChange={setScamGuard}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={scamGuard ? Colors.accent : Colors.muted}
            />
          </View>

          <Divider />

          <View style={styles.toggleRow}>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Media Auto-Privacy</AppText>
              <AppText variant="muted" style={styles.rowDesc}>Blur sensitive documents or money screenshots in unknown chats.</AppText>
            </View>
            <Switch
              value={mediaPrivacy}
              onValueChange={setMediaPrivacy}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={mediaPrivacy ? Colors.accent : Colors.muted}
            />
          </View>
        </View>

        {/* ── Quick Actions ── */}
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Quick Actions</AppText>

          <SafetyAction
            icon={PhoneOff}
            title="Block Scam Number"
            desc="Add to the community-wide blocklist"
            color={Colors.danger}
          />
          <Divider />
          <SafetyAction
            icon={AlertTriangle}
            title="Report Fraud"
            desc="Flag a suspicious conversation for review"
            color="#E8A838"
          />
          <Divider />
          <SafetyAction
            icon={Search}
            title="Verify Identity"
            desc="Check if a business profile is verified"
            color={Colors.accent}
          />
        </View>

        {/* ── Privacy Tip ── */}
        <View style={styles.tipBox}>
          <Lock size={20} color={Colors.muted} />
          <AppText variant="muted" style={styles.tipText}>
            Mazungumzo AI runs locally on your device. Your private messages are never uploaded to the cloud for analysis.
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}

function SafetyAction({ icon: Icon, title, desc, color }: any) {
  return (
    <Pressable style={({ pressed }) => [styles.actionRow, pressed && { backgroundColor: Colors.surface2 }]}>
      <View style={[styles.actionIcon, { backgroundColor: `${color}15` }]}>
        <Icon size={20} color={color} />
      </View>
      <View style={styles.rowMain}>
        <AppText style={styles.rowTitle}>{title}</AppText>
        <AppText variant="muted" style={styles.rowDesc}>{desc}</AppText>
      </View>
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: {
    paddingBottom: 100,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(62, 207, 173, 0.05)',
    margin: Spacing.lg,
    padding: Spacing.xl,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: 'rgba(62, 207, 173, 0.2)',
    gap: 16,
  },
  statusMain: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.text,
  },
  statusDesc: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: 28,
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
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: 16,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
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
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },
  tipBox: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.xl,
    gap: 12,
    alignItems: 'flex-start',
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
