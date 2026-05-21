import React from 'react';
import { FlatList, Pressable, StyleSheet, View, ScrollView } from 'react-native';
import { Camera, MessageCirclePlus, Search, ShoppingBag } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { conversationsAPI, storiesAPI, socketService } from '../../api';
import { AppHeader, ChatListItem, EmptyState, IconButton, Screen, Avatar, AppText } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useUIStore, useChatStore } from '../../store';
import type { Conversation, Story } from '../../types';

export function ChatsScreen() {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const lowData = useUIStore((state) => state.isLowDataMode);

  const { data: convData, isLoading: isLoadingConv, refetch: refetchConv } = useQuery({
    queryKey: ['conversations'],
    queryFn: conversationsAPI.listConversations,
  });

  const { data: storyData } = useQuery({
    queryKey: ['stories'],
    queryFn: storiesAPI.listStories,
  });

  React.useEffect(() => {
    const unsubscribe = socketService.addListener((data) => {
      if (data.type === 'new_message') {
        refetchConv();
      }
    });
    return () => unsubscribe();
  }, [refetchConv]);

  // Test Mock Data
  const MOCK_CONVERSATIONS: Conversation[] = [
    {
      id: 'mock-1',
      type: 'direct',
      name: 'Brian Mwangi',
      recipient_phone: '+254712345678',
      avatar: null,
      unread_count: 2,
      members_count: 2,
      created_at: new Date(Date.now() - 3600000).toISOString(),
      last_message: {
        id: 'msg-1',
        sender: 'Brian Mwangi',
        text: 'Are we still meeting at Westlands today?',
        type: 'text',
        timestamp: new Date(Date.now() - 300000).toISOString(),
        is_mine: false,
      }
    },
    {
      id: 'mock-2',
      type: 'direct',
      name: 'Sarah Chen',
      recipient_phone: '+254798765432',
      avatar: null,
      unread_count: 0,
      members_count: 2,
      created_at: new Date(Date.now() - 86400000).toISOString(),
      last_message: {
        id: 'msg-2',
        sender: 'You',
        text: 'The UI looks amazing! Thanks Sarah.',
        type: 'text',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        is_mine: true,
        status: 'read',
      }
    },
    {
      id: 'mock-3',
      type: 'direct',
      name: 'Kelvin Kibet',
      recipient_phone: '+254701234567',
      avatar: null,
      unread_count: 5,
      members_count: 2,
      created_at: new Date(Date.now() - 172800000).toISOString(),
      last_message: {
        id: 'msg-3',
        sender: 'Kelvin Kibet',
        text: 'Did you see the new feature update?',
        type: 'text',
        timestamp: new Date(Date.now() - 1200000).toISOString(),
        is_mine: false,
      }
    }
  ];

  const MOCK_STORIES: Story[] = [
    {
      id: 'story-1',
      user: { id: 'u1', name: 'Brian Mwangi', phone: '', status_text: '', avatar: null },
      media_url: 'https://picsum.photos/seed/kenya1/800/1200',
      caption: '',
      created_at: new Date().toISOString(),
      expires_at: new Date().toISOString(),
      views_count: 0,
    },
    {
      id: 'story-2',
      user: { id: 'u2', name: 'Sarah Chen', phone: '', status_text: '', avatar: 'https://i.pravatar.cc/150?u=sarah' },
      media_url: 'https://picsum.photos/seed/tech1/800/1200',
      caption: '',
      created_at: new Date().toISOString(),
      expires_at: new Date().toISOString(),
      views_count: 0,
    },
    {
      id: 'story-3',
      user: { id: 'u3', name: 'Kelvin Kibet', phone: '', status_text: '', avatar: null },
      media_url: 'https://picsum.photos/seed/food1/800/1200',
      caption: '',
      created_at: new Date().toISOString(),
      expires_at: new Date().toISOString(),
      views_count: 0,
    }
  ];

  const conversations: Conversation[] = convData?.data?.length > 0 ? convData.data : MOCK_CONVERSATIONS;
  const stories: Story[] = storyData?.data?.length > 0 ? storyData.data : MOCK_STORIES;

  return (
    <Screen edges={['top', 'left', 'right']}>
      <AppHeader
        title="Chats"
        subtitle={isLoadingConv ? 'Syncing conversations' : 'Private by default'}
        right={
          <>
            <IconButton icon={Camera} color={Colors.muted} onPress={() => navigation.navigate('Camera')} />
            <IconButton icon={Search} color={Colors.muted} onPress={() => navigation.navigate('SearchChats')} />
            <IconButton icon={ShoppingBag} color={Colors.accent} onPress={() => navigation.navigate('Marketplace')} />
          </>
        }
      />

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        refreshing={isLoadingConv}
        onRefresh={refetchConv}
        ListHeaderComponent={
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.storiesContent}
            style={styles.storiesWrapper}
          >
            <Pressable style={styles.storyItem} onPress={() => navigation.navigate('StoryComposer')}>
              <View style={styles.myAvatarWrap}>
                <Avatar name="Me" size={56} />
                <View style={styles.plusIcon}>
                  <AppText style={styles.plusText}>+</AppText>
                </View>
              </View>
            </Pressable>
            {!lowData && stories.length > 0
              ? stories.map((story) => (
                  <Pressable
                    key={story.id}
                    style={styles.storyItem}
                    onPress={() => navigation.navigate('StoryViewer', { story })}
                  >
                    <View style={styles.avatarRing}>
                      <Avatar name={story.user.name} uri={story.user.avatar} size={56} />
                    </View>
                  </Pressable>
                ))
              : null}
          </ScrollView>
        }
        renderItem={({ item }) => (
          <ChatListItem
            conversation={item}
            onPress={() =>
              navigation.navigate('ChatThread', {
                conversationId: item.id,
                title: item.name || item.last_message?.sender || 'Conversation',
                recipientPhone: item.recipient_phone,
              })
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={MessageCirclePlus}
            title="No chats yet"
            body="Start a direct chat from contacts once your backend contacts are synced."
          />
        }
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('NewChat')}
        style={({ pressed }) => [
          styles.fab,
          pressed && { opacity: 0.9, transform: [{ scale: 0.95 }] }
        ]}
      >
        <MessageCirclePlus color={Colors.bg} size={26} strokeWidth={2.5} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  storiesWrapper: {
    paddingTop: 12,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  storiesContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  storyItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  myAvatarWrap: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusIcon: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: Colors.accent,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusText: {
    color: Colors.bg,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: -1,
  },
  fab: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: 100, // Move to 100 to float above new pill bar
    width: 60,
    height: 60,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
});
