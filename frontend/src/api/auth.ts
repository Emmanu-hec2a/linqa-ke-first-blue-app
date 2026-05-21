/**
 * Authentication API calls
 */

import client from './client';
import { API_CONFIG } from '../constants';
import type { UserProfile } from '../types';

export interface OTPRequestResponse {
  message: string;
}

export interface OTPVerifyRequest {
  phone: string;
  code: string;
}

export interface OTPVerifyResponse {
  access: string;
  refresh: string;
  user: UserProfile & { is_new?: boolean };
}

export interface FirebaseLoginResponse {
  access: string;
  refresh: string;
  user: UserProfile & { is_new?: boolean };
}

export const authAPI = {
  requestOTP: async (phone: string): Promise<OTPRequestResponse> => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.AUTH}/request-otp/`,
      { phone }
    );
    return response.data;
  },

  verifyOTP: async (payload: OTPVerifyRequest): Promise<OTPVerifyResponse> => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.AUTH}/verify-otp/`,
      payload
    );
    return response.data;
  },

  // Exchange a Firebase ID token for Django JWT tokens
  firebaseLogin: async (firebaseIdToken: string): Promise<FirebaseLoginResponse> => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.AUTH}/firebase/`,
      { id_token: firebaseIdToken }
    );
    return response.data;
  },

  refreshToken: async (refresh: string) => {
    const response = await client.post(
      `${API_CONFIG.ENDPOINTS.AUTH}/token/refresh/`,
      { refresh }
    );
    return response.data;
  },

  logout: async () => {
    await client.post(`${API_CONFIG.ENDPOINTS.AUTH}/logout/`);
  },
};