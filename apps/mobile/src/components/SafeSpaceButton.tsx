// ===========================================
// SafeSpace Button - The Green Heart
// ===========================================
// Floating button for quick access to help and support

import React, { useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Modal,
  View,
  Text,
  Pressable,
  Linking,
  ScrollView,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, borderRadius } from '../theme';

interface SafeSpaceResource {
  title: string;
  description: string;
  phoneNumber?: string;
  url?: string;
  isEmergency?: boolean;
}

// Default Israeli resources
const DEFAULT_RESOURCES: SafeSpaceResource[] = [
  {
    title: 'ער"ן - עזרה ראשונה נפשית',
    description: 'קו חירום לתמיכה נפשית 24/7',
    phoneNumber: '1201',
    isEmergency: true,
  },
  {
    title: 'עמותת ל.ב - נוער בסיכון',
    description: 'קו חם לילדים ונוער',
    phoneNumber: '*6583',
    isEmergency: true,
  },
  {
    title: 'סה"ר - סיוע והקשבה ראשונית',
    description: 'קו סיוע נפשי',
    phoneNumber: '*2651',
  },
  {
    title: 'נט"ל - נפגעי טראומה',
    description: 'קו תמיכה לנפגעי טראומה',
    phoneNumber: '1-800-363-363',
  },
];

export function SafeSpaceButton(): React.JSX.Element {
  const [isModalVisible, setModalVisible] = useState(false);

  const openModal = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setModalVisible(true);
  };

  const closeModal = (): void => {
    setModalVisible(false);
  };

  const handleCall = async (phoneNumber: string): Promise<void> => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const url = `tel:${phoneNumber.replace('*', '%2A')}`;
    await Linking.openURL(url);
  };

  const handleLink = async (url: string): Promise<void> => {
    await Linking.openURL(url);
  };

  return (
    <>
      {/* Floating Heart Button */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={openModal}
        activeOpacity={0.8}
        accessibilityLabel="מרחב בטוח - גישה לעזרה ותמיכה"
        accessibilityRole="button"
      >
        <Text style={styles.heartIcon}>💚</Text>
      </TouchableOpacity>

      {/* SafeSpace Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>💚 מרחב בטוח</Text>
              <Pressable onPress={closeModal} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            {/* Message */}
            <Text style={styles.supportMessage}>
              את/ה לא לבד. אנחנו כאן בשבילך.
            </Text>

            {/* Resources List */}
            <ScrollView style={styles.resourcesList}>
              {DEFAULT_RESOURCES.map((resource, index) => (
                <View
                  key={index}
                  style={[
                    styles.resourceCard,
                    resource.isEmergency && styles.emergencyCard,
                  ]}
                >
                  <Text style={styles.resourceTitle}>
                    {resource.isEmergency && '🆘 '}
                    {resource.title}
                  </Text>
                  <Text style={styles.resourceDescription}>
                    {resource.description}
                  </Text>
                  
                  <View style={styles.resourceActions}>
                    {resource.phoneNumber && (
                      <TouchableOpacity
                        style={styles.callButton}
                        onPress={() => handleCall(resource.phoneNumber!)}
                      >
                        <Text style={styles.callButtonText}>
                          📞 {resource.phoneNumber}
                        </Text>
                      </TouchableOpacity>
                    )}
                    
                    {resource.url && (
                      <TouchableOpacity
                        style={styles.linkButton}
                        onPress={() => handleLink(resource.url!)}
                      >
                        <Text style={styles.linkButtonText}>🔗 לאתר</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </ScrollView>

            {/* Quick Report Button */}
            <TouchableOpacity style={styles.reportButton}>
              <Text style={styles.reportButtonText}>
                🚨 דיווח על תוכן פוגעני
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    bottom: 100,
    right: spacing.md,
    width: 56,
    height: 56,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 100,
  },
  heartIcon: {
    fontSize: 28,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.backgroundCard,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    backgroundColor: colors.backgroundCard,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  supportMessage: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  resourcesList: {
    paddingHorizontal: spacing.lg,
  },
  resourceCard: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  emergencyCard: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  resourceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  resourceDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  resourceActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  callButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  callButtonText: {
    color: colors.background,
    fontWeight: '600',
    fontSize: 16,
  },
  linkButton: {
    backgroundColor: colors.backgroundLight,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  linkButtonText: {
    color: colors.text,
    fontSize: 14,
  },
  reportButton: {
    marginTop: spacing.md,
    marginHorizontal: spacing.lg,
    backgroundColor: colors.error,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  reportButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
});
