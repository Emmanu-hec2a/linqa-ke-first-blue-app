import client from './client';

export const neighborhoodAPI = {
  getDashboard: async () => {
    const response = await client.get('/api/neighborhood/dashboard/');
    return response.data;
  }
};
