import client from './client';

export const marketplaceAPI = {
  listCategories: async () => {
    const response = await client.get('/api/marketplace/categories/');
    return response.data;
  },

  listListings: async (params?: { category?: string; q?: string }) => {
    const response = await client.get('/api/marketplace/listings/', { params });
    return response.data;
  },

  getSellerStats: async (userId?: string) => {
    const url = userId
      ? `/api/marketplace/seller/${userId}/stats/`
      : '/api/marketplace/seller/me/stats/';
    const response = await client.get(url);
    return response.data;
  },

  myListings: async () => {
    const response = await client.get('/api/marketplace/listings/me/');
    return response.data;
  }
};
