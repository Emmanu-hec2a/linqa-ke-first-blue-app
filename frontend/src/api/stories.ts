/**
 * Stories API calls
 */

import client from './client';
import { API_CONFIG } from '../constants';

export const storiesAPI = {
  listStories: async () => {
    const response = await client.get(`${API_CONFIG.ENDPOINTS.STORIES}/`);
    return response.data;
  },

  createStory: async (payload: FormData | { media_url: string; caption?: string }) => {
    const response = await client.post(`${API_CONFIG.ENDPOINTS.STORIES}/`, payload, {
      headers: payload instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return response.data;
  },

  getStory: async (storyId: string) => {
    const response = await client.get(`${API_CONFIG.ENDPOINTS.STORIES}/${storyId}/`);
    return response.data;
  },

  deleteStory: async (storyId: string) => {
    const response = await client.delete(`${API_CONFIG.ENDPOINTS.STORIES}/${storyId}/`);
    return response.data;
  },
};
