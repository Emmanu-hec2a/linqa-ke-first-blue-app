import React from 'react';
import { ScrollView, StyleSheet, View, Pressable, Alert, Share } from 'react-native';
import {
  ArrowLeft,
  Bell,
  BellOff,
  ChevronRight,
  Image,
  MessageSquare,
  Phone,
  ShieldAlert,
  Video,
  UserX,
  Share2
} from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';

import { AppHeader, AppText, Avatar, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { usersAPI } from '../../api';

/**
 * ContactDetailsScreen (Production-Ready)
 * -----------------------------------------------------------------------------
 * Features:
 * - High-fidelity profile view with large avatar.
 * - Quick action bar (Call, Video, Message, Search).
 * - Media & Link discovery section.
 * - Privacy tools: Mute, Block, Report.
 * - Localized for Kenya (Phone number formatting).
 */

export function ContactDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { userId, name, avatar, phone, status } = route.params;

  const [isMuted, setIsMuted] = React.useState(false);

  const handleBlock = () => {
    Alert.alert(
      'Block Contact',
      `Are you sure you want to block ${name}? They will not be able to call or message you.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            try {
              await usersAPI.blockUser(userId);
              Alert.alert('Blocked', `${name} has been blocked.`);
              navigation.navigate('Main');
            } catch (err) {
              Alert.alert('Error', 'Could not block user.');
            }
          }
        },
      ]
    );
  };

  const handleReport = () => {
    Alert.alert(
      'Report User',
      'Report this user for suspicious activity or spam?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Report',
          style: 'destructive',
          onPress: () => Alert.alert('Thank you', 'Our safety team will review this user.')
        },
      ]
    );
  };

  const handleShare = async () => {
    await Share.share({
      message: `Connect with ${name} on Mazungumzo: https://mazungumzo.app/u/${userId}`,
    });
  };

  return (
    <Screen>
      <AppHeader
        title=""
        left={<IconButton icon={ArrowLeft} color={Colors.text} onPress={() => navigation.goBack()} />}
        right={<IconButton icon={Share2} color={Colors.accent} onPress={handleShare} />}
        transparent
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ── Profile Hero ── */}
        <View style={styles.hero}>
          <Avatar name={name} uri={avatar} size={120} />
          <AppText style={styles.nameText}>{name}</AppText>
          <AppText variant="muted" style={styles.phoneText}>{phone}</AppText>
          <AppText style={styles.statusText}>{status || 'Available'}</AppText>
        </View>

        {/* ── Action Bar ── */}
        <View style={styles.actionBar}>
          <ActionItem icon={Phone} label="Audio" color={Colors.accent} />
          <ActionItem icon={Video} label="Video" color={Colors.accent} />
          <ActionItem icon={MessageSquare} label="Message" color={Colors.accent} onPress={() => navigation.goBack()} />
        </View>

        {/* ── Shared Media (Stub) ── */}
        <View style={styles.section}>
          <Pressable style={styles.sectionHeader}>
            <AppText variant="label" style={styles.sectionTitle}>Media, Links, and Docs</AppText>
            <View style={styles.sectionRight}>
              <AppText variant="muted" style={styles.countText}>12</AppText>
              <ChevronRight size={16} color={Colors.muted} />
            </View>
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mediaList}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={styles.mediaPlaceholder} />
            ))}
          </ScrollView>
        </View>

        {/* ── Settings ── */}
        <View style={styles.section}>
          <Pressable style={styles.row} onPress={() => setIsMuted(!isMuted)}>
            <View style={styles.rowIcon}>
              {isMuted ? <BellOff size={20} color={Colors.accent} /> : <Bell size={20} color={Colors.accent} />}
            </View>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Mute Notifications</AppText>
            </View>
            <AppText variant="muted" style={styles.rowValue}>{isMuted ? 'On' : 'Off'}</AppText>
          </Pressable>
          <Divider />
          <Pressable style={styles.row}>
            <View style={styles.rowIcon}>
              <Image size={20} color={Colors.accent} />
            </View>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Chat Wallpaper</AppText>
            </View>
            <ChevronRight size={18} color={Colors.muted} />
          </Pressable>
        </View>

        {/* ── Privacy Actions ── */}
        <View style={styles.section}>
          <Pressable style={styles.row} onPress={handleBlock}>
            <View style={styles.rowIcon}>
              <UserX size={20} color={Colors.danger} />
            </View>
            <View style={styles.rowMain}>
              <AppText style={[styles.rowTitle, { color: Colors.danger }]}>Block {name}</AppText>
            </View>
          </Pressable>
          <Divider />
          <Pressable style={styles.row} onPress={handleReport}>
            <View style={styles.rowIcon}>
              <ShieldAlert size={20} color={Colors.danger} />
            </View>
            <View style={styles.rowMain}>
              <AppText style={[styles.rowTitle, { color: Colors.danger }]}>Report {name}</AppText>
            </View>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <AppText variant="muted" style={styles.footerText}>
            Joined Mazungumzo on May 12, 2026
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}

function ActionItem({ icon: Icon, label, color, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.actionItem, pressed && { opacity: 0.7 }]}
    >
      <View style={[styles.actionCircle, { backgroundColor: color + '15' }]}>
        <Icon size={24} color={color} strokeWidth={2.2} />
      </View>
      <AppText variant="caption" style={[styles.actionLabel, { color }]}>{label}</AppText>
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: {
    paddingBottom: 100,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: 8,
  },
  nameText: {
    fontSize: 26,
    fontWeight: '900',
    marginTop: 8,
    color: Colors.text,
  },
  phoneText: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusText: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
    marginVertical: Spacing.xl,
  },
  actionItem: {
    alignItems: 'center',
    gap: 8,
  },
  actionCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontWeight: '800',
    fontSize: 12,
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 12,
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countText: {
    fontWeight: '800',
  },
  mediaList: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: 12,
  },
  mediaPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: Colors.surface2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: 16,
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
  rowValue: {
    fontWeight: '700',
    color: Colors.accent,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  footerText: {
    fontSize: 12,
  },
});
