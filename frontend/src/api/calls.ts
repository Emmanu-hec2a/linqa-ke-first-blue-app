/**
 * Calls API calls
 */

import client from './client';
import { API_CONFIG } from '../constants';

export const callsAPI = {
  getCallHistory: async () => {
    const response = await client.get(`${API_CONFIG.ENDPOINTS.CALLS}/`);
    return response.data;
  },

  initiateCall: async (data: {
    receiver_id: string;
    type: 'voice' | 'video';
  }) => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.CALLS}/`,
      data
    );
    return response.data;
  },

  updateCallStatus: async (
    callId: string,
    status: 'answered' | 'ended' | 'declined'
  ) => {
    const response = await client.patch(
      `${API_CONFIG.ENDPOINTS.CALLS}/${callId}/`,
      { status }
    );
    return response.data;
  },
};
