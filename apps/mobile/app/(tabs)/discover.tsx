// ===========================================
// Discover Screen - Category-based browsing
// ===========================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { colors, spacing, borderRadius } from '../../src/theme';
import type { FlickCategory } from '@flicke/shared-types';

interface CategoryItem {
  id: FlickCategory;
  icon: string;
  label: string;
  color: string;
}

const CATEGORIES: CategoryItem[] = [
  { id: 'GENERAL', icon: '✨', label: 'כללי', color: '#007AFF' },
  { id: 'FOOD', icon: '🍕', label: 'אוכל', color: '#FF9500' },
  { id: 'KIDS', icon: '👶', label: 'ילדים', color: '#FF2D55' },
  { id: 'FAMILY', icon: '👨‍👩‍👧', label: 'משפחה', color: '#5856D6' },
  { id: 'LGBTQ', icon: '🏳️‍🌈', label: 'גאווה', color: '#FF375F' },
  { id: 'HELP', icon: '💚', label: 'עזרה ותמיכה', color: '#00FF88' },
];

export default function DiscoverScreen(): React.JSX.Element {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FlickCategory | null>(null);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🔍 גלה</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="חפש סרטונים, יוצרים..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView style={styles.content}>
        {/* Categories */}
        <Text style={styles.sectionTitle}>קטגוריות</Text>
        <View style={styles.categoriesGrid}>
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryCard,
                { borderColor: category.color },
                selectedCategory === category.id && {
                  backgroundColor: category.color + '20',
                },
              ]}
              onPress={() =>
                setSelectedCategory(
                  selectedCategory === category.id ? null : category.id
                )
              }
            >
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={styles.categoryLabel}>{category.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Trending Section */}
        <Text style={styles.sectionTitle}>🔥 פופולרי עכשיו</Text>
        <View style={styles.trendingPlaceholder}>
          <Text style={styles.placeholderEmoji}>🎬</Text>
          <Text style={styles.placeholderText}>סרטונים פופולריים יופיעו כאן</Text>
        </View>

        {/* For You Section */}
        <Text style={styles.sectionTitle}>💜 מותאם אישית</Text>
        <View style={styles.trendingPlaceholder}>
          <Text style={styles.placeholderEmoji}>✨</Text>
          <Text style={styles.placeholderText}>
            המלצות אישיות יופיעו כאן
          </Text>
        </View>
      </ScrollView>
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
  searchContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  searchInput: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    fontSize: 16,
    textAlign: 'right',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 2,
  },
  categoryIcon: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  categoryLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  trendingPlaceholder: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  placeholderEmoji: {
    fontSize: 40,
    marginBottom: spacing.sm,
  },
  placeholderText: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
});
