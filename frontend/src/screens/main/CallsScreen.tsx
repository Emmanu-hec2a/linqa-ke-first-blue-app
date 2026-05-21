import React from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Phone, PhoneCall, Search, Video } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';

import { callsAPI } from '../../api';
import { AppHeader, AppText, Avatar, EmptyState, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useAuthStore } from '../../store';
import type { CallRecord } from '../../types';
import { formatCallDuration, formatMessageTime } from '../../utils';

export function CallsScreen() {
  const navigation = useNavigation<any>();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['calls'],
    queryFn: callsAPI.getCallHistory,
  });
  const calls: CallRecord[] = data?.data || [];
  const user = useAuthStore((state) => state.user);

  return (
    <Screen>
      <AppHeader
        title="Calls"
        subtitle={isLoading ? 'Loading history' : 'Voice and video'}
        right={<IconButton icon={Search} color={Colors.muted} onPress={() => navigation.navigate('SearchChats')} />}
      />
      <FlatList
        data={calls}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const peer = item.caller.id === user?.id ? item.receiver : item.caller;
          const Icon = item.type === 'video' ? Video : Phone;
          const isMissed = item.status === 'missed' || item.status === 'declined';

          return (
            <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <Avatar name={peer.name} uri={peer.avatar} size={54} online={peer.is_online} />
              <View style={styles.main}>
                <AppText variant="label" style={styles.name} numberOfLines={1}>
                  {peer.name}
                </AppText>
                <View style={styles.statusLine}>
                  <View style={[styles.statusDot, { backgroundColor: isMissed ? Colors.danger : Colors.accent }]} />
                  <AppText variant="muted" style={styles.details} numberOfLines={1}>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)} · {formatMessageTime(item.started_at)}
                    {item.duration_seconds ? ` · ${formatCallDuration(item.duration_seconds)}` : ''}
                  </AppText>
                </View>
              </View>
              <View style={styles.iconContainer}>
                <Icon color={isMissed ? Colors.danger : Colors.accent} size={20} strokeWidth={2.5} />
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState icon={PhoneCall} title="No calls yet" body="Voice and video calls will appear here." />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: Spacing.sm,
  },
  row: {
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  pressed: {
    backgroundColor: Colors.surface,
  },
  main: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  statusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  details: {
    fontSize: 13,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
});
