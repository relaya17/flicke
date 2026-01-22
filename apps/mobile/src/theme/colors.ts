// ===========================================
// Flicke Design System - Colors
// ===========================================

export const colors = {
  // Primary Colors
  primary: '#00FF88', // Neon Green - SafeSpace button
  primaryDark: '#00CC6A',
  secondary: '#FF6B6B', // Coral - for alerts
  
  // Background Colors
  background: '#111111', // Main dark background
  backgroundLight: '#1A1A1A',
  backgroundCard: '#222222',
  
  // Text Colors
  text: '#FFFFFF',
  textSecondary: '#AAAAAA',
  textMuted: '#666666',
  
  // Status Colors
  success: '#00FF88',
  warning: '#FFB800',
  error: '#FF4444',
  info: '#00B4FF',
  
  // Category Colors
  categories: {
    FOOD: '#FF9500',
    KIDS: '#FF2D55',
    FAMILY: '#5856D6',
    LGBTQ: '#FF375F',
    HELP: '#00FF88',
    GENERAL: '#007AFF',
  } as const,
  
  // Wellbeing Bar
  wellbeingBar: 'rgba(17, 17, 17, 0.9)', // #111111 with 90% opacity
  
  // Overlay
  overlay: 'rgba(0, 0, 0, 0.7)',
  overlayLight: 'rgba(0, 0, 0, 0.5)',
} as const;

export type ColorKey = keyof typeof colors;
