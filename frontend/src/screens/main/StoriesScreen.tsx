import React, { useState } from 'react';
import { Pressable, StyleSheet, View, SectionList } from 'react-native';
import { Camera, ChevronDown, ChevronRight, MoreVertical, Plus, Sparkles } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';

import { storiesAPI } from '../../api';
import { Colors, Spacing } from '../../constants';
import { AppHeader, AppText, Avatar, IconButton, Screen } from '../../components';
import type { Story } from '../../types';
import { formatMessageTime } from '../../utils';

export function StoriesScreen() {
  const navigation = useNavigation<any>();
  const [mutedExpanded, setMutedExpanded] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['stories'],
    queryFn: storiesAPI.listStories,
  });

  // Enhanced Mock Data with Viewed/Muted states
  const MOCK_STORIES: (Story & { isViewed?: boolean; isMuted?: boolean })[] = [
    {
      id: 'story-1',
      user: { id: 'u1', name: 'Brian Mwangi', phone: '', status_text: '', avatar: null },
      media_url: 'https://picsum.photos/seed/kenya1/800/1200',
      caption: 'Sunset at Diani Beach! 🌅',
      created_at: new Date(Date.now() - 3600000).toISOString(),
      expires_at: new Date(Date.now() + 82800000).toISOString(),
      views_count: 12,
      isViewed: false,
    },
    {
      id: 'story-2',
      user: { id: 'u2', name: 'Sarah Chen', phone: '', status_text: '', avatar: 'https://i.pravatar.cc/150?u=sarah' },
      media_url: 'https://picsum.photos/seed/tech1/800/1200',
      caption: 'New office setup is finally ready. 💻✨',
      created_at: new Date(Date.now() - 7200000).toISOString(),
      expires_at: new Date(Date.now() + 79200000).toISOString(),
      views_count: 45,
      isViewed: true,
    },
    {
      id: 'story-3',
      user: { id: 'u3', name: 'Kelvin Kibet', phone: '', status_text: '', avatar: null },
      media_url: 'https://picsum.photos/seed/food1/800/1200',
      caption: 'Best Nyama Choma in town! 🍖🔥',
      created_at: new Date(Date.now() - 10800000).toISOString(),
      expires_at: new Date(Date.now() + 75600000).toISOString(),
      views_count: 8,
      isViewed: false,
    },
    {
      id: 'story-4',
      user: { id: 'u4', name: 'John Doe', phone: '', status_text: '', avatar: null },
      media_url: 'https://picsum.photos/seed/hike/800/1200',
      caption: 'Morning hike! ⛰️',
      created_at: new Date(Date.now() - 14400000).toISOString(),
      expires_at: new Date(Date.now() + 72000000).toISOString(),
      views_count: 5,
      isMuted: true,
      isViewed: false,
    }
  ];

  const stories = data?.data?.length > 0 ? data.data : MOCK_STORIES;

  const recentUpdates = stories.filter((s: any) => !s.isViewed && !s.isMuted);
  const viewedUpdates = stories.filter((s: any) => s.isViewed && !s.isMuted);
  const mutedUpdates = stories.filter((s: any) => s.isMuted);

  const sections = [
    { title: 'Recent updates', data: recentUpdates },
    { title: 'Viewed updates', data: viewedUpdates },
    { title: 'Muted updates', data: mutedExpanded ? mutedUpdates : [] },
  ].filter(section => section.data.length > 0 || (section.title === 'Muted updates' && mutedUpdates.length > 0));

  const renderStoryItem = ({ item }: { item: any }) => (
    <Pressable
      style={({ pressed }) => [styles.storyRow, pressed && styles.pressed]}
      onPress={() => navigation.navigate('StoryViewer', { story: item })}
    >
      <View style={[styles.avatarContainer, item.isViewed ? styles.viewedRing : styles.recentRing]}>
        <Avatar name={item.user.name} uri={item.user.avatar} size={54} />
      </View>
      <View style={styles.storyInfo}>
        <AppText variant="label" style={styles.userName}>{item.user.name}</AppText>
        <AppText variant="muted" style={styles.time}>{formatMessageTime(item.created_at)}</AppText>
      </View>
    </Pressable>
  );

  return (
    <Screen>
      <AppHeader
        title="Updates"
        subtitle="Status and stories"
        right={
          <>
            <IconButton icon={Camera} color={Colors.muted} onPress={() => navigation.navigate('StoryCamera')} />
            <IconButton icon={MoreVertical} color={Colors.muted} />
          </>
        }
      />

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerPadding}>
            <AppText variant="label" style={styles.statusLabel}>Status</AppText>
            <Pressable
              style={({ pressed }) => [styles.myStoryRow, pressed && styles.pressed]}
              onPress={() => navigation.navigate('StoryComposer')}
            >
              <View style={styles.myStoryAvatar}>
                <Avatar name="My status" size={54} />
                <View style={styles.plusBadge}>
                  <Plus color={Colors.bg} size={14} strokeWidth={4} />
                </View>
              </View>
              <View style={styles.storyInfo}>
                <AppText variant="label" style={styles.userName}>My status</AppText>
                <AppText variant="muted" style={styles.time}>Tap to add status update</AppText>
              </View>
            </Pressable>
          </View>
        }
        renderSectionHeader={({ section: { title } }) => {
          if (title === 'Muted updates') {
            return (
              <Pressable
                style={styles.mutedHeader}
                onPress={() => setMutedExpanded(!mutedExpanded)}
              >
                <AppText style={styles.mutedHeaderText}>{title}</AppText>
                {mutedExpanded ? <ChevronDown size={18} color={Colors.muted} /> : <ChevronRight size={18} color={Colors.muted} />}
              </Pressable>
            );
          }
          return <AppText style={styles.sectionHeaderText}>{title}</AppText>;
        }}
        renderItem={renderStoryItem}
        stickySectionHeadersEnabled={false}
      />

      <View style={styles.fabContainer}>
        <Pressable
          style={({ pressed }) => [styles.fabSmall, pressed && styles.fabPressed]}
          onPress={() => navigation.navigate('StoryComposer')}
        >
          <Sparkles color={Colors.accent} size={20} strokeWidth={2.5} />
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.fabLarge, pressed && styles.fabPressed]}
          onPress={() => navigation.navigate('StoryCamera')}
        >
          <Camera color={Colors.bg} size={24} strokeWidth={2.5} />
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 120,
  },
  headerPadding: {
    paddingTop: Spacing.md,
  },
  statusLabel: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    fontSize: 20,
    fontWeight: '800',
  },
  myStoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  storyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  pressed: {
    backgroundColor: Colors.surface,
  },
  myStoryAvatar: {
    width: 54,
    height: 54,
  },
  plusBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.accent,
    borderWidth: 2,
    borderColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    padding: 3,
    borderRadius: 30,
    borderWidth: 2,
  },
  recentRing: {
    borderColor: Colors.accent,
  },
  viewedRing: {
    borderColor: Colors.border,
  },
  storyInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  userName: {
    fontSize: 17,
    fontWeight: '700',
  },
  time: {
    fontSize: 14,
    marginTop: 2,
  },
  sectionHeaderText: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  mutedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  mutedHeaderText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fabContainer: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: 110,
    alignItems: 'center',
    gap: Spacing.md,
  },
  fabSmall: {
    width: 48,
    height: 48,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  fabLarge: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: Colors.accent,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.95 }],
  },
});
