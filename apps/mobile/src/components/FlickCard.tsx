// ===========================================
// Flick Card - Full-screen Video Component
// ===========================================
// TikTok-style video card with "ערך" (appreciation) button

import React, { useRef, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { colors, spacing, borderRadius } from '../theme';
import type { FlickFeedItem, FlickCategory } from '@flicke/shared-types';
import { useWellbeingStore, useAuthStore } from '../stores';
import * as api from '../services/api';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FlickCardProps {
  flick: FlickFeedItem;
  isActive: boolean;
}

const CATEGORY_LABELS: Record<FlickCategory, string> = {
  FOOD: '🍕 אוכל',
  KIDS: '👶 ילדים',
  FAMILY: '👨‍👩‍👧 משפחה',
  LGBTQ: '🏳️‍🌈 גאווה',
  HELP: '💚 עזרה',
  GENERAL: '✨ כללי',
};

export function FlickCard({ flick, isActive }: FlickCardProps): React.JSX.Element {
  const videoRef = useRef<Video>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [appreciated, setAppreciated] = useState(false);
  const [appreciationCount, setAppreciationCount] = useState(flick.appreciationCount);
  const [showDoubleTapHeart, setShowDoubleTapHeart] = useState(false);
  
  const { incrementWatchTime, incrementFlicksWatched } = useWellbeingStore();
  const { isAuthenticated } = useAuthStore();
  
  const lastTap = useRef<number>(0);

  // Handle video playback based on active state
  useEffect(() => {
    if (isActive) {
      videoRef.current?.playAsync();
      incrementFlicksWatched();
    } else {
      videoRef.current?.pauseAsync();
    }
  }, [isActive]);

  // Track watch time
  useEffect(() => {
    if (!isActive || !isPlaying) return;

    const interval = setInterval(() => {
      incrementWatchTime(1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, isPlaying]);

  const handlePlaybackStatusUpdate = useCallback((status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);
    }
  }, []);

  const togglePlayPause = useCallback(async () => {
    if (isPlaying) {
      await videoRef.current?.pauseAsync();
    } else {
      await videoRef.current?.playAsync();
    }
  }, [isPlaying]);

  const handleDoubleTap = useCallback(async () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;

    if (now - lastTap.current < DOUBLE_TAP_DELAY) {
      // Double tap detected - appreciate
      if (!appreciated && isAuthenticated) {
        await handleAppreciate();
      }
      
      // Show heart animation
      setShowDoubleTapHeart(true);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      setTimeout(() => {
        setShowDoubleTapHeart(false);
      }, 800);
    } else {
      // Single tap - toggle play/pause
      await togglePlayPause();
    }

    lastTap.current = now;
  }, [appreciated, isAuthenticated, togglePlayPause]);

  const handleAppreciate = async (): Promise<void> => {
    if (!isAuthenticated) return;

    try {
      if (appreciated) {
        await api.removeAppreciation(flick.id);
        setAppreciated(false);
        setAppreciationCount((prev) => prev - 1);
      } else {
        await api.appreciateFlick(flick.id);
        setAppreciated(true);
        setAppreciationCount((prev) => prev + 1);
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (error) {
      console.error('Failed to appreciate:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Video */}
      <Pressable style={styles.videoContainer} onPress={handleDoubleTap}>
        <Video
          ref={videoRef}
          source={{ uri: flick.videoUrl }}
          style={styles.video}
          resizeMode={ResizeMode.COVER}
          isLooping
          onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
          posterSource={{ uri: flick.thumbnailUrl ?? undefined }}
          usePoster={!!flick.thumbnailUrl}
        />
        
        {/* Play/Pause Indicator */}
        {!isPlaying && isActive && (
          <View style={styles.playIndicator}>
            <Text style={styles.playIcon}>▶️</Text>
          </View>
        )}

        {/* Double Tap Heart Animation */}
        {showDoubleTapHeart && (
          <View style={styles.doubleTapHeart}>
            <Text style={styles.doubleTapHeartIcon}>💜</Text>
          </View>
        )}
      </Pressable>

      {/* Right Side Actions */}
      <View style={styles.actionsContainer}>
        {/* Creator Avatar */}
        <TouchableOpacity style={styles.avatarContainer}>
          {flick.creator.avatarUrl ? (
            <Image
              source={{ uri: flick.creator.avatarUrl }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>
                {flick.creator.username[0]?.toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.followBadge}>
            <Text style={styles.followIcon}>+</Text>
          </View>
        </TouchableOpacity>

        {/* Appreciate Button (ערך) */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleAppreciate}
        >
          <Text style={[styles.actionIcon, appreciated && styles.actionIconActive]}>
            {appreciated ? '💜' : '🤍'}
          </Text>
          <Text style={styles.actionCount}>{appreciationCount}</Text>
          <Text style={styles.actionLabel}>ערך</Text>
        </TouchableOpacity>

        {/* Comments Button (שיח) */}
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionIcon}>💬</Text>
          <Text style={styles.actionCount}>0</Text>
          <Text style={styles.actionLabel}>שיח</Text>
        </TouchableOpacity>

        {/* Share Button */}
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionIcon}>📤</Text>
          <Text style={styles.actionLabel}>שתף</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Info */}
      <View style={styles.infoContainer}>
        <View style={styles.creatorInfo}>
          <Text style={styles.creatorName}>@{flick.creator.username}</Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>
              {CATEGORY_LABELS[flick.category]}
            </Text>
          </View>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {flick.title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: colors.background,
  },
  videoContainer: {
    flex: 1,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  playIndicator: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -30 }, { translateY: -30 }],
    width: 60,
    height: 60,
    borderRadius: borderRadius.full,
    backgroundColor: colors.overlayLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    fontSize: 24,
  },
  doubleTapHeart: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -40 }, { translateY: -40 }],
  },
  doubleTapHeartIcon: {
    fontSize: 80,
  },
  actionsContainer: {
    position: 'absolute',
    right: spacing.md,
    bottom: 150,
    alignItems: 'center',
    gap: spacing.lg,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    borderColor: colors.text,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.text,
  },
  avatarInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.background,
  },
  followBadge: {
    position: 'absolute',
    bottom: -4,
    left: '50%',
    transform: [{ translateX: -10 }],
    width: 20,
    height: 20,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  followIcon: {
    color: colors.background,
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 32,
  },
  actionIconActive: {
    transform: [{ scale: 1.1 }],
  },
  actionCount: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  actionLabel: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  infoContainer: {
    position: 'absolute',
    left: spacing.md,
    right: 80,
    bottom: 100,
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  creatorName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginRight: spacing.sm,
  },
  categoryBadge: {
    backgroundColor: colors.overlayLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  categoryText: {
    color: colors.text,
    fontSize: 12,
  },
  title: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
});
