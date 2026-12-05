import type { UpdateProfilePayload, User } from '../types';
import { apiRequest } from './apiClient';
import { mapBackendUser } from './authService';

export const userService = {
  async getAllUsers(): Promise<User[]> {
    const res = await apiRequest<{ users: Parameters<typeof mapBackendUser>[0][] }>(
      '/users'
    );
    return res.users.map(mapBackendUser);
  },

  async searchUsers(query: string): Promise<User[]> {
    const users = await this.getAllUsers();
    const clean = query.trim().toLowerCase();
    if (!clean) {
      return users;
    }
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(clean) ||
        u.username.toLowerCase().includes(clean) ||
        u.bio.toLowerCase().includes(clean) ||
        u.location.toLowerCase().includes(clean)
    );
  },

  async getUserById(userId: string): Promise<User | null> {
    const res = await apiRequest<{ user: Parameters<typeof mapBackendUser>[0] }>(
      `/users/${userId}`
    );
    return res.user ? mapBackendUser(res.user) : null;
  },

  async updateProfile(_userId: string, payload: UpdateProfilePayload): Promise<User> {
    const res = await apiRequest<{ user: Parameters<typeof mapBackendUser>[0] }>(
      '/users/me',
      {
        method: 'PATCH',
        body: JSON.stringify({
          name: payload.name,
          bio: payload.bio,
          location: payload.location,
          avatar_url: payload.avatarUrl || '',
        }),
      }
    );
    return mapBackendUser(res.user);
  },

  async toggleFollow(_currentUserId: string, targetUserId: string): Promise<User[]> {
    const res = await apiRequest<{ users: Parameters<typeof mapBackendUser>[0][] }>(
      `/users/${targetUserId}/follow`,
      {
        method: 'POST',
      }
    );
    return res.users.map(mapBackendUser);
  },
};
