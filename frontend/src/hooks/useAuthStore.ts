import { create } from 'zustand';
import { authApi } from '@/lib/api';
import type { AuthStore, User } from '@/types';

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user: User | null) =>
    set({ user, isAuthenticated: !!user }),

  setToken: (token: string | null) => {
    if (token) {
      localStorage.setItem('launchpad_token', token);
    } else {
      localStorage.removeItem('launchpad_token');
    }
    set({ token });
  },

  logout: () => {
    localStorage.removeItem('launchpad_token');
    set({ user: null, token: null, isAuthenticated: false });
    authApi.logout().catch(() => {}); // fire and forget
    window.location.href = '/';
  },

  initialize: async () => {
    if (typeof window === 'undefined') {
      set({ isLoading: false });
      return;
    }

    const token = localStorage.getItem('launchpad_token');
    if (!token) {
      set({ isLoading: false });
      return;
    }

    set({ token });

    try {
      const user = await authApi.getMe();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      // Token invalid or expired
      localStorage.removeItem('launchpad_token');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
