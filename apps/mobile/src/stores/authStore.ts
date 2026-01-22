// ===========================================
// Auth Store - Zustand
// ===========================================

import { create } from 'zustand';
import type { User } from '@flicke/shared-types';
import * as api from '../services/api';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const result = await api.login(email, password);
      await api.setTokens(result.tokens);
      set({ 
        user: result.user, 
        isAuthenticated: true,
        isLoading: false 
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (username, email, password) => {
    set({ isLoading: true });
    try {
      const result = await api.register(username, email, password);
      await api.setTokens(result.tokens);
      set({ 
        user: result.user, 
        isAuthenticated: true,
        isLoading: false 
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await api.logout();
    } finally {
      set({ 
        user: null, 
        isAuthenticated: false,
        isLoading: false 
      });
    }
  },

  loadUser: async () => {
    set({ isLoading: true });
    try {
      const token = await api.getAccessToken();
      if (!token) {
        set({ isLoading: false });
        return;
      }
      
      const user = await api.getCurrentUser();
      set({ 
        user, 
        isAuthenticated: true,
        isLoading: false 
      });
    } catch {
      await api.clearTokens();
      set({ 
        user: null, 
        isAuthenticated: false,
        isLoading: false 
      });
    }
  },

  setUser: (user) => {
    set({ 
      user, 
      isAuthenticated: user !== null 
    });
  },
}));
