import React, { useState, useEffect } from 'react';
import { FlatList, Pressable, StyleSheet, View, TextInput, ActivityIndicator } from 'react-native';
import { ChevronLeft, Search, UserPlus, Users } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { usersAPI, conversationsAPI } from '../../api';
import { AppHeader, AppText, Avatar, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import type { UserProfile } from '../../api/users';

export function NewChatScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [contacts, setContacts] = useState<UserProfile[]>([]);
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const response = await usersAPI.getContacts();
      setContacts(response.data);
    } catch (error) {
      console.error('[ERROR] Load contacts failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (text: string) => {
    setSearch(text);
    if (text.length < 2) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const response = await usersAPI.searchUsers(text);
      setSearchResults(response.data);
    } catch (error) {
      console.error('[ERROR] User search failed:', error);
    } finally {
      setSearching(false);
    }
  };

  const startChat = async (user: UserProfile) => {
    try {
      // Find or create conversation
      const response = await conversationsAPI.getOrCreateDirect(user.id);
      navigation.replace('ChatThread', {
        conversationId: response.data.id,
        title: user.name,
        recipientPhone: user.phone,
      });
    } catch (error) {
      console.error('[ERROR] Start chat failed:', error);
    }
  };

  const data = search.length >= 2 ? searchResults : contacts;

  return (
    <Screen>
      <AppHeader
        title="New Chat"
        subtitle={`${contacts.length} contacts`}
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
      />

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={18} color={Colors.muted} />
          <TextInput
            placeholder="Search by name or phone..."
            placeholderTextColor={Colors.muted}
            value={search}
            onChangeText={handleSearch}
            style={styles.searchInput}
            autoFocus
          />
          {searching && <ActivityIndicator size="small" color={Colors.accent} />}
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          !search && (
            <View style={styles.actions}>
              <Pressable style={styles.actionRow}>
                <View style={styles.actionIcon}>
                  <Users size={20} color={Colors.accent} />
                </View>
                <AppText variant="label" style={styles.actionText}>New Group</AppText>
              </Pressable>
              <Pressable style={styles.actionRow}>
                <View style={styles.actionIcon}>
                  <UserPlus size={20} color={Colors.accent} />
                </View>
                <AppText variant="label" style={styles.actionText}>New Contact</AppText>
              </Pressable>

              <AppText variant="label" style={styles.sectionHeader}>
                Contacts on Mazungumzo
              </AppText>
            </View>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => startChat(item)}
            style={({ pressed }) => [styles.userRow, pressed && { backgroundColor: Colors.surface2 }]}
          >
            <Avatar name={item.name} uri={item.avatar} size={50} online={item.is_online} />
            <View style={styles.userInfo}>
              <AppText variant="label" style={styles.userName}>{item.name}</AppText>
              <AppText variant="muted" style={styles.userStatus} numberOfLines={1}>
                {item.status_text || 'Available'}
              </AppText>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          !loading && (
            <View style={styles.empty}>
              <AppText variant="muted">
                {search ? 'No users found' : 'Start a chat from your synced contacts'}
              </AppText>
            </View>
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    padding: Spacing.lg,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: Colors.text,
    fontSize: 15,
  },
  list: {
    paddingBottom: 40,
  },
  actions: {
    paddingTop: Spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: 16,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 16,
    fontWeight: '700',
  },
  sectionHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
    color: Colors.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: 12,
  },
  userInfo: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.sm,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
  },
  userStatus: {
    fontSize: 13,
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 60,
  },
});
