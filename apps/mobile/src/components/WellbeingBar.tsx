// ===========================================
// Wellbeing Bar - Watch Time Awareness
// ===========================================
// Bottom bar showing mindful watch time

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { colors, spacing, borderRadius } from '../theme';
import { useWellbeingStore } from '../stores';

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} דקות`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours} שעות ו-${remainingMinutes} דקות`;
}

function getWellbeingMessage(minutes: number): string {
  if (minutes < 15) {
    return '✨ נהנה מהצפייה!';
  } else if (minutes < 30) {
    return '👍 צפייה מודעת';
  } else if (minutes < 45) {
    return '💭 אולי הגיע הזמן להפסקה?';
  } else if (minutes < 60) {
    return '🌿 מומלץ לקחת הפסקה';
  }
  return '⏰ הגיע הזמן להפסקה!';
}

function getBarColor(minutes: number): string {
  if (minutes < 30) return colors.primary;
  if (minutes < 45) return colors.warning;
  return colors.error;
}

export function WellbeingBar(): React.JSX.Element {
  const { 
    watchTimeSeconds, 
    showReminder, 
    dismissReminder, 
    takingBreak 
  } = useWellbeingStore();
  
  const minutes = Math.floor(watchTimeSeconds / 60);
  const message = getWellbeingMessage(minutes);
  const barColor = getBarColor(minutes);

  return (
    <>
      {/* Bottom Wellbeing Bar */}
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={[styles.indicator, { backgroundColor: barColor }]} />
          <View style={styles.textContainer}>
            <Text style={styles.timeText}>
              {formatTime(watchTimeSeconds)}
            </Text>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        </View>
      </View>

      {/* Break Reminder Modal */}
      <Modal
        visible={showReminder}
        animationType="fade"
        transparent
        onRequestClose={dismissReminder}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalEmoji}>🌿</Text>
            <Text style={styles.modalTitle}>זמן להפסקה?</Text>
            <Text style={styles.modalMessage}>
              צפית כבר {formatTime(watchTimeSeconds)}.{'\n'}
              מומלץ לקחת הפסקה קצרה, לשתות מים,{'\n'}
              ולהסתכל רחוק מהמסך.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.breakButton}
                onPress={takingBreak}
              >
                <Text style={styles.breakButtonText}>
                  ☕ אקח הפסקה
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.continueButton}
                onPress={dismissReminder}
              >
                <Text style={styles.continueButtonText}>
                  ממשיך/ה עוד קצת
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.wellbeingBar,
    paddingBottom: 34, // Safe area
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
  },
  textContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  messageText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
  },
  modalEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  modalMessage: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  modalButtons: {
    width: '100%',
    gap: spacing.sm,
  },
  breakButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  breakButtonText: {
    color: colors.background,
    fontWeight: '600',
    fontSize: 16,
  },
  continueButton: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  continueButtonText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});
