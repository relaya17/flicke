// ===========================================
// Wellbeing Store - Zustand
// ===========================================

import { create } from 'zustand';
import type { WellbeingSettings, WellbeingSession } from '@flicke/shared-types';
import * as api from '../services/api';

interface WellbeingState {
  settings: WellbeingSettings | null;
  currentSession: WellbeingSession | null;
  watchTimeSeconds: number;
  flicksWatched: number;
  showReminder: boolean;
  
  // Actions
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<WellbeingSettings>) => Promise<void>;
  startSession: () => Promise<void>;
  endSession: () => Promise<void>;
  incrementWatchTime: (seconds: number) => void;
  incrementFlicksWatched: () => void;
  checkReminder: () => void;
  dismissReminder: () => void;
  takingBreak: () => void;
}

export const useWellbeingStore = create<WellbeingState>((set, get) => ({
  settings: null,
  currentSession: null,
  watchTimeSeconds: 0,
  flicksWatched: 0,
  showReminder: false,

  loadSettings: async () => {
    try {
      const settings = await api.getWellbeingSettings();
      set({ settings });
    } catch {
      // Use defaults if not authenticated
      set({
        settings: {
          userId: '',
          reminderInterval: 30,
          dailyLimit: null,
          isEnabled: true,
        },
      });
    }
  },

  updateSettings: async (newSettings) => {
    try {
      const settings = await api.updateWellbeingSettings(newSettings);
      set({ settings });
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  },

  startSession: async () => {
    try {
      const session = await api.startWellbeingSession();
      set({ 
        currentSession: session,
        watchTimeSeconds: 0,
        flicksWatched: 0,
      });
    } catch {
      // Start local session if not authenticated
      set({
        watchTimeSeconds: 0,
        flicksWatched: 0,
      });
    }
  },

  endSession: async () => {
    const { currentSession, watchTimeSeconds, flicksWatched } = get();
    
    if (currentSession) {
      try {
        await api.updateCurrentSession({
          totalWatchTime: watchTimeSeconds,
          flicksWatched,
        });
        await api.endWellbeingSession();
      } catch {
        // Ignore errors
      }
    }
    
    set({ 
      currentSession: null,
      watchTimeSeconds: 0,
      flicksWatched: 0,
    });
  },

  incrementWatchTime: (seconds) => {
    set((state) => ({
      watchTimeSeconds: state.watchTimeSeconds + seconds,
    }));
    get().checkReminder();
  },

  incrementFlicksWatched: () => {
    set((state) => ({
      flicksWatched: state.flicksWatched + 1,
    }));
  },

  checkReminder: () => {
    const { settings, watchTimeSeconds } = get();
    
    if (!settings?.isEnabled) return;
    
    const reminderIntervalSeconds = settings.reminderInterval * 60;
    
    // Show reminder every X minutes
    if (watchTimeSeconds > 0 && watchTimeSeconds % reminderIntervalSeconds < 5) {
      set({ showReminder: true });
    }
    
    // Check daily limit
    if (settings.dailyLimit) {
      const dailyLimitSeconds = settings.dailyLimit * 60;
      if (watchTimeSeconds >= dailyLimitSeconds) {
        set({ showReminder: true });
      }
    }
  },

  dismissReminder: () => {
    set({ showReminder: false });
  },

  takingBreak: () => {
    const { currentSession } = get();
    
    if (currentSession) {
      api.updateCurrentSession({
        breaksTaken: 1, // Will increment on server
      }).catch(() => {});
    }
    
    set({ showReminder: false });
  },
}));
