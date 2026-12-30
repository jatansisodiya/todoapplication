import type { LoginPayload, RegisterPayload, User } from '../interfaces/User';
import { apiRequest } from './api';

const AUTH_ENDPOINT = '/auth';

export const authService = {
  async login(payload: LoginPayload): Promise<User> {
    const response = await apiRequest<User, LoginPayload>({
      endpoint: `${AUTH_ENDPOINT}/login`,
      method: 'POST',
      body: payload,
    });
    return response.data;
  },

  async register(payload: RegisterPayload): Promise<User> {
    const response = await apiRequest<User, RegisterPayload>({
      endpoint: `${AUTH_ENDPOINT}/register`,
      method: 'POST',
      body: payload,
    });
    return response.data;
  },
};
