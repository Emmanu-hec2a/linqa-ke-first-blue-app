/**
 * Axios HTTP client with JWT interceptors
 */

import axios, { AxiosError, AxiosInstance } from 'axios';
import { MMKV } from 'react-native-mmkv';
import { API_CONFIG } from '../constants';
import { useAuthStore } from '../store/authStore';

const storage = new MMKV();

const client: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: 15000,
});

client.interceptors.request.use(
  async (config) => {
    const token = storage.getString('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest?.headers?.['x-retry-count']
    ) {
      try {
        const refreshToken = storage.getString('refresh_token');
        if (!refreshToken) throw new Error('No refresh token');

        const response = await axios.post(
          `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH}/token/refresh/`,
          { refresh: refreshToken }
        );

        const { access } = response.data;
        storage.set('access_token', access);

        if (originalRequest) {
          originalRequest.headers.Authorization = `Bearer ${access}`;
          originalRequest.headers['x-retry-count'] = '1';
          return client(originalRequest);
        }
      } catch (refreshError) {
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default client;
