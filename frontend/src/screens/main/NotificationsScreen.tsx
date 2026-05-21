import React from 'react';
import { ScrollView, StyleSheet, Switch, View, Pressable } from 'react-native';
import { Bell, ChevronLeft, ChevronRight, MessageSquare, Users, Volume2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useUIStore } from '../../store';

export function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const messages = useUIStore((state) => state.messageNotifications);
  const setMessages = useUIStore((state) => state.setMessageNotifications);
  const groups = useUIStore((state) => state.groupNotifications);
  const setGroups = useUIStore((state) => state.setGroupNotifications);
  const preview = useUIStore((state) => state.notificationPreview);
  const setPreview = useUIStore((state) => state.setNotificationPreview);

  return (
    <Screen>
      <AppHeader
        title="Notifications"
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Messages</AppText>
          <View style={styles.toggleRow}>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Message Notifications</AppText>
              <AppText variant="muted">Show alerts for new messages</AppText>
            </View>
            <Switch
              value={messages}
              onValueChange={setMessages}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={messages ? Colors.accent : Colors.muted}
            />
          </View>
          <Divider />
          <Pressable style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surface2 }]}>
            <Volume2 size={20} color={Colors.accent} />
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Notification Tone</AppText>
              <AppText variant="muted">Default</AppText>
            </View>
            <ChevronRight size={18} color={Colors.muted} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Groups</AppText>
          <View style={styles.toggleRow}>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Group Notifications</AppText>
              <AppText variant="muted">Show alerts for group messages</AppText>
            </View>
            <Switch
              value={groups}
              onValueChange={setGroups}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={groups ? Colors.accent : Colors.muted}
            />
          </View>
          <Divider />
          <Pressable style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surface2 }]}>
            <Volume2 size={20} color={Colors.accent} />
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Notification Tone</AppText>
              <AppText variant="muted">Default</AppText>
            </View>
            <ChevronRight size={18} color={Colors.muted} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Preview</AppText>
          <View style={styles.toggleRow}>
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Show Preview</AppText>
              <AppText variant="muted">Show message text in notifications</AppText>
            </View>
            <Switch
              value={preview}
              onValueChange={setPreview}
              trackColor={{ false: Colors.surface3, true: Colors.accentDim }}
              thumbColor={preview ? Colors.accent : Colors.muted}
            />
          </View>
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
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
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
});
