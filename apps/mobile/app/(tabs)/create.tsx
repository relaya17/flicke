// ===========================================
// Create Screen - Upload new Flick
// ===========================================

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius } from '../../src/theme';
import { useAuthStore } from '../../src/stores';

export default function CreateScreen(): React.JSX.Element {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.emoji}>🎬</Text>
          <Text style={styles.title}>יצירת תוכן</Text>
          <Text style={styles.description}>
            התחבר כדי לשתף את הסרטונים שלך עם הקהילה
          </Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push('/auth/login')}
          >
            <Text style={styles.loginButtonText}>התחברות</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>➕ יצירה</Text>
      </View>

      <View style={styles.content}>
        <TouchableOpacity style={styles.createOption}>
          <View style={styles.optionIcon}>
            <Text style={styles.optionEmoji}>📹</Text>
          </View>
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>צלם עכשיו</Text>
            <Text style={styles.optionDescription}>
              צלם סרטון חדש ישירות מהמצלמה
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.createOption}>
          <View style={styles.optionIcon}>
            <Text style={styles.optionEmoji}>📁</Text>
          </View>
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>העלה מהגלריה</Text>
            <Text style={styles.optionDescription}>
              בחר סרטון קיים מהמכשיר שלך
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.guidelinesCard}>
          <Text style={styles.guidelinesTitle}>💡 טיפים ליצירה</Text>
          <Text style={styles.guidelinesText}>
            • שתף תוכן חיובי ומעניין{'\n'}
            • וודא שהסרטון ברור ואיכותי{'\n'}
            • הוסף תיאור מושך{'\n'}
            • בחר קטגוריה מתאימה
          </Text>
        </View>

        <View style={styles.safetyNote}>
          <Text style={styles.safetyIcon}>🛡️</Text>
          <Text style={styles.safetyText}>
            כל הסרטונים עוברים בדיקה לפני פרסום כדי להבטיח סביבה בטוחה לכולם
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 64,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  loginButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  loginButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  createOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  optionIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.backgroundLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  optionEmoji: {
    fontSize: 28,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  guidelinesCard: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  guidelinesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  guidelinesText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  safetyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '20',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  safetyIcon: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  safetyText: {
    flex: 1,
    fontSize: 12,
    color: colors.text,
    lineHeight: 18,
  },
});
