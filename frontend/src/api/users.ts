/**
 * Users API calls
 */

import client from './client';
import { API_CONFIG } from '../constants';

export interface UserProfile {
  id: string;
  phone: string;
  name: string;
  avatar?: string;
  status_text: string;
  is_online: boolean;
  last_seen?: string;
}

export const usersAPI = {
  getProfile: async (): Promise<{ data: UserProfile }> => {
    const response = await client.get(`${API_CONFIG.ENDPOINTS.USERS}/me/`);
    return response.data;
  },

  updateProfile: async (
    updates: Partial<Omit<UserProfile, 'id' | 'phone' | 'is_online'>> | FormData
  ) => {
    const isFormData = updates instanceof FormData;
    const response = await client.patch(
      `${API_CONFIG.ENDPOINTS.USERS}/me/`,
      updates,
      isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    );
    return response.data;
  },

  updateFCMToken: async (token: string) => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.USERS}/me/fcm-token/`,
      { fcm_token: token }
    );
    return response.data;
  },

  getContacts: async (): Promise<{ data: UserProfile[] }> => {
    const response = await client.get(
      `${API_CONFIG.ENDPOINTS.USERS}/me/contacts/`
    );
    return response.data;
  },

  searchUsers: async (query: string): Promise<{ data: UserProfile[] }> => {
    const response = await client.get(`${API_CONFIG.ENDPOINTS.USERS}/search/`, {
      params: { q: query },
    });
    return response.data;
  },

  blockUser: async (userId: string) => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.USERS}/${userId}/block/`
    );
    return response.data;
  },

  unblockUser: async (userId: string) => {
    const response = await client.delete(
      `${API_CONFIG.ENDPOINTS.USERS}/${userId}/block/`
    );
    return response.data;
  },
};
