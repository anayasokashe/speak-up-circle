import type { AuthSession, LoginPayload, RegisterPayload, User } from '../types';
import {
  apiRequest,
  getStoredToken,
  normalizeTimestamp,
  setStoredToken,
} from './apiClient';

export interface AuthResult {
  user: User;
  session: AuthSession;
}

interface BackendUserDto {
  id: number | string;
  name: string;
  username: string;
  email?: string;
  avatar_url?: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  created_at?: string;
  joinedAt?: string;
  followers?: Array<number | string>;
  following?: Array<number | string>;
}

export function mapBackendUser(u: BackendUserDto): User {
  return {
    id: String(u.id),
    name: u.name || '',
    username: u.username || '',
    email: u.email || '',
    avatarUrl: u.avatar_url || u.avatarUrl || '',
    bio: u.bio || '',
    location: u.location || '',
    joinedAt: normalizeTimestamp(u.created_at || u.joinedAt),
    followers: Array.isArray(u.followers) ? u.followers.map(String) : [],
    following: Array.isArray(u.following) ? u.following.map(String) : [],
  };
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResult> {
    const res = await apiRequest<{ token: string; user: BackendUserDto }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    setStoredToken(res.token);
    const user = mapBackendUser(res.user);
    return {
      user,
      session: {
        userId: user.id,
        token: res.token,
        loggedInAt: new Date().toISOString(),
      },
    };
  },

  async register(payload: RegisterPayload): Promise<AuthResult> {
    const res = await apiRequest<{ token: string; user: BackendUserDto }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    setStoredToken(res.token);
    const user = mapBackendUser(res.user);
    return {
      user,
      session: {
        userId: user.id,
        token: res.token,
        loggedInAt: new Date().toISOString(),
      },
    };
  },

  async restoreSession(): Promise<User | null> {
    if (!getStoredToken()) {
      return null;
    }
    try {
      const res = await apiRequest<{ user: BackendUserDto }>('/auth/me');
      return mapBackendUser(res.user);
    } catch {
      setStoredToken(null);
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiRequest<{ message: string }>('/auth/logout', { method: 'POST' });
    } catch {
      // Proceed with client session clear
    }
    setStoredToken(null);
  },
};
