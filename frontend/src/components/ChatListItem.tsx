import React from 'react';
import { Pressable, StyleSheet, View, Animated } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Archive, Check, CheckCheck, MoreHorizontal, Phone, Pin } from 'lucide-react-native';

import { Colors, Spacing } from '../constants';
import type { Conversation } from '../types';
import { formatMessageTime } from '../utils';
import { AppText } from './AppText';
import { Avatar } from './Avatar';

interface ChatListItemProps {
  conversation: Conversation;
  onPress: () => void;
}

function StatusTick({ status }: { status?: 'sent' | 'delivered' | 'read' }) {
  if (status === 'sent') return <Check size={15} color={Colors.muted} style={styles.tick} />;
  if (status === 'delivered') return <CheckCheck size={15} color={Colors.muted} style={styles.tick} />;
  if (status === 'read') return <CheckCheck size={15} color={Colors.accent} style={styles.tick} />;
  return null;
}

export function ChatListItem({ conversation, onPress }: ChatListItemProps) {
  const title = conversation.name || conversation.last_message?.sender || 'Conversation';
  const preview = conversation.last_message?.text || 'No messages yet';
  const timestamp = conversation.last_message?.timestamp || conversation.created_at;
  const isMine = conversation.last_message?.is_mine;

  const renderLeftActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [0, 60],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });
    return (
      <View style={styles.leftActions}>
        <Animated.View style={[styles.action, { backgroundColor: '#3B82F6', transform: [{ scale }] }]}>
          <Pin size={20} color="#FFF" strokeWidth={2.5} />
        </Animated.View>
      </View>
    );
  };

  const renderRightActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-180, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });
    return (
      <View style={styles.rightActions}>
        <Animated.View style={[styles.action, { backgroundColor: '#64748B', transform: [{ scale }] }]}>
          <Archive size={20} color="#FFF" />
        </Animated.View>
        <Animated.View style={[styles.action, { backgroundColor: Colors.accent, transform: [{ scale }] }]}>
          <Phone size={20} color={Colors.bg} />
        </Animated.View>
        <Animated.View style={[styles.action, { backgroundColor: Colors.surface2, transform: [{ scale }] }]}>
          <MoreHorizontal size={20} color={Colors.text} />
        </Animated.View>
      </View>
    );
  };

  return (
    <Swipeable
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      friction={2}
      containerStyle={styles.swipeContainer}
      leftThreshold={30}
      rightThreshold={30}
    >
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <Avatar name={title} uri={conversation.avatar} size={52} online={conversation.type === 'group' ? undefined : true} />
        <View style={styles.main}>
          <View style={styles.topLine}>
            <AppText variant="label" numberOfLines={1} style={styles.name}>
              {title}
            </AppText>
            <AppText variant="caption" style={conversation.unread_count ? styles.activeTime : styles.time}>
              {formatMessageTime(timestamp)}
            </AppText>
          </View>
          <View style={styles.bottomLine}>
            {isMine && <StatusTick status={conversation.last_message?.status} />}
            <AppText variant="muted" numberOfLines={1} style={styles.preview}>
              {preview}
            </AppText>
            {conversation.unread_count ? (
              <View style={styles.badge}>
                <AppText variant="caption" style={styles.badgeText}>
                  {conversation.unread_count}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.bg,
  },
  pressed: {
    backgroundColor: Colors.surface,
  },
  main: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  name: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
  },
  time: {
    fontSize: 12,
    color: Colors.muted,
    width: 48,
    textAlign: 'right',
  },
  activeTime: {
    fontSize: 12,
    color: Colors.accent,
    fontWeight: '800',
    width: 48,
    textAlign: 'right',
  },
  bottomLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  preview: {
    flex: 1,
    fontSize: 15,
  },
  tick: {
    marginRight: 2,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0D9488', // Distinct teal for better contrast
    paddingHorizontal: 4,
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeText: {
    color: '#FFF', // White text for better contrast
    fontSize: 11,
    fontWeight: '900',
  },
  leftActions: {
    flexDirection: 'row',
    width: 60,
  },
  rightActions: {
    flexDirection: 'row',
    width: 180,
  },
  swipeContainer: {
    backgroundColor: Colors.bg,
  },
  action: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
});
