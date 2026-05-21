import React, { useState, useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, View, TextInput, ActivityIndicator } from 'react-native';
import { ChevronLeft, Search, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { debounce } from 'lodash';

import { conversationsAPI } from '../../api';
import { AppHeader, AppText, Avatar, IconButton, Screen, ChatListItem } from '../../components';
import { Colors, Spacing } from '../../constants';
import type { Conversation } from '../../types';

export function SearchChatsScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchResults = async (query: string) => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await conversationsAPI.listConversations({ q: query });
      setResults(response.data);
    } catch (error) {
      console.error('[ERROR] Conversation search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((text: string) => fetchResults(text), 300),
    []
  );

  const handleSearch = (text: string) => {
    setSearch(text);
    debouncedSearch(text);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <IconButton
          icon={ChevronLeft}
          color={Colors.text}
          onPress={() => navigation.goBack()}
        />
        <View style={styles.searchBar}>
          <Search size={18} color={Colors.muted} />
          <TextInput
            placeholder="Search chats..."
            placeholderTextColor={Colors.muted}
            value={search}
            onChangeText={handleSearch}
            style={styles.searchInput}
            autoFocus
          />
          {search ? (
            <Pressable onPress={() => handleSearch('')}>
              <X size={18} color={Colors.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ChatListItem
            conversation={item}
            onPress={() =>
              navigation.replace('ChatThread', {
                conversationId: item.id,
                title: item.name || 'Conversation',
                recipientPhone: item.recipient_phone,
              })
            }
          />
        )}
        ListEmptyComponent={
          !loading && search.length >= 2 ? (
            <View style={styles.empty}>
              <AppText variant="muted">No conversations found matching "{search}"</AppText>
            </View>
          ) : !loading && !search ? (
            <View style={styles.empty}>
              <AppText variant="muted">Find messages or people</AppText>
            </View>
          ) : null
        }
        ListFooterComponent={loading ? <ActivityIndicator color={Colors.accent} style={{ marginTop: 20 }} /> : null}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: Colors.text,
    fontSize: 16,
  },
  list: {
    paddingBottom: 40,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 100,
  },
});
