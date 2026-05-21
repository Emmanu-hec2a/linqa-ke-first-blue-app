/**
 * Chat state management
 */

import { create } from 'zustand';

interface Chat {
  id: string;
  name: string;
  avatar?: string;
  lastMessage?: string;
  unreadCount: number;
  timestamp: Date;
}

interface ChatState {
  chats: Chat[];
  activeConversationId: string | null;
  typingUsers: Map<string, string[]>; // conversationId -> [userIds]

  setChats: (chats: Chat[]) => void;
  setActiveConversation: (id: string | null) => void;
  addChat: (chat: Chat) => void;
  updateChat: (id: string, updates: Partial<Chat>) => void;
  setTyping: (conversationId: string, userId: string, isTyping: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  chats: [],
  activeConversationId: null,
  typingUsers: new Map(),

  setChats: (chats) => set({ chats }),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  addChat: (chat) =>
    set((state) => ({
      chats: [chat, ...state.chats],
    })),

  updateChat: (id, updates) =>
    set((state) => ({
      chats: state.chats.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),

  setTyping: (conversationId, userId, isTyping) =>
    set((state) => {
      const typingUsers = new Map(state.typingUsers);
      const users = typingUsers.get(conversationId) || [];

      if (isTyping && !users.includes(userId)) {
        typingUsers.set(conversationId, [...users, userId]);
      } else if (!isTyping) {
        typingUsers.set(
          conversationId,
          users.filter((u) => u !== userId)
        );
      }

      return { typingUsers };
    }),
}));
