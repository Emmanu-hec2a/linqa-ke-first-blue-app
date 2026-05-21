/**
 * Conversations API calls
 */

import client from './client';
import { API_CONFIG } from '../constants';

export interface MessagePayload {
  type: string;
  text?: string;
  media_url?: string;
  reply_to?: string;
}

export const conversationsAPI = {
  listConversations: async () => {
    const response = await client.get(
      `${API_CONFIG.ENDPOINTS.CONVERSATIONS}/`
    );
    return response.data;
  },

  createConversation: async (data: {
    type: 'direct' | 'group';
    participant_ids?: string[];
    name?: string;
  }) => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.CONVERSATIONS}/`,
      data
    );
    return response.data;
  },

  getConversation: async (conversationId: string) => {
    const response = await client.get(
      `${API_CONFIG.ENDPOINTS.CONVERSATIONS}/${conversationId}/`
    );
    return response.data;
  },

  getMessages: async (
    conversationId: string,
    cursor?: string,
    limit: number = 30
  ) => {
    const response = await client.get(
      `${API_CONFIG.ENDPOINTS.CONVERSATIONS}/${conversationId}/messages/`,
      { params: { cursor, limit } }
    );
    return response.data;
  },

  sendMessage: async (
    conversationId: string,
    payload: FormData | MessagePayload
  ) => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.CONVERSATIONS}/${conversationId}/messages/`,
      payload,
      {
        headers:
          payload instanceof FormData
            ? { 'Content-Type': 'multipart/form-data' }
            : {},
      }
    );
    return response.data;
  },

  markAsRead: async (conversationId: string) => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.CONVERSATIONS}/${conversationId}/read/`
    );
    return response.data;
  },

  addReaction: async (
    conversationId: string,
    messageId: string,
    emoji: string
  ) => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.CONVERSATIONS}/${conversationId}/messages/${messageId}/react/`,
      { emoji }
    );
    return response.data;
  },

  removeReaction: async (
    conversationId: string,
    messageId: string,
    emoji: string
  ) => {
    const response = await client.delete(
      `${API_CONFIG.ENDPOINTS.CONVERSATIONS}/${conversationId}/messages/${messageId}/react/`,
      { data: { emoji } }
    );
    return response.data;
  },
};
