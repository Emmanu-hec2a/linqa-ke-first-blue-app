import client from './client';

export const chamasAPI = {
  getSummary: async () => {
    const response = await client.get('/api/chamas/summary/');
    return response.data;
  },

  listChamas: async () => {
    const response = await client.get('/api/chamas/list/');
    return response.data;
  },

  recentContributions: async () => {
    const response = await client.get('/api/chamas/contributions/recent/');
    return response.data;
  }
};
