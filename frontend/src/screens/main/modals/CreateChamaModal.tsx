import React, { useState, useCallback } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { X } from 'lucide-react-native';
import { AppText, IconButton } from '../../../components';
import { Spacing, useColors } from '../../../constants';
import client from '../../../api/client';
import { API_CONFIG } from '../../../constants';

interface CreateChamaModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface FormData {
  name: string;
  description: string;
  targetAmount: string;
  contributionAmount: string;
  frequency: 'weekly' | 'monthly';
}

const INITIAL_FORM: FormData = {
  name: '',
  description: '',
  targetAmount: '',
  contributionAmount: '',
  frequency: 'monthly',
};

export function CreateChamaModal({
  visible,
  onClose,
  onSuccess,
}: CreateChamaModalProps) {
  const Colors = useColors();
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = useCallback(
    (field: keyof FormData, value: string) => {
      setForm(prev => ({ ...prev, [field]: value }));
      if (error) setError(null);
    },
    [error]
  );

  const validateForm = (): boolean => {
    if (!form.name.trim()) {
      setError('Group name is required');
      return false;
    }
    if (!form.targetAmount || isNaN(Number(form.targetAmount))) {
      setError('Valid target amount is required');
      return false;
    }
    if (!form.contributionAmount || isNaN(Number(form.contributionAmount))) {
      setError('Valid contribution amount is required');
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError(null);

      await client.post(`${API_CONFIG.ENDPOINTS.CHAMAS}/create/`, {
        name: form.name.trim(),
        description: form.description.trim(),
        target_amount: Number(form.targetAmount),
        contribution_amount: Number(form.contributionAmount),
        frequency: form.frequency,
      });

      setForm(INITIAL_FORM);
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        'Failed to create group'
      );
      console.error('Error creating chama:', err);
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(Colors);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <AppText style={styles.title}>Create New Chama</AppText>
            <IconButton icon={X} color={Colors.text} onPress={onClose} />
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {error && (
              <View style={styles.errorBanner}>
                <AppText style={styles.errorText}>{error}</AppText>
              </View>
            )}

            {/* Group Name */}
            <View style={styles.fieldGroup}>
              <AppText style={styles.label}>Group Name *</AppText>
              <TextInput
                style={styles.input}
                placeholder="e.g., Nairobi Tech Team"
                placeholderTextColor={Colors.muted}
                value={form.name}
                onChangeText={value => handleInputChange('name', value)}
                editable={!loading}
              />
            </View>

            {/* Description */}
            <View style={styles.fieldGroup}>
              <AppText style={styles.label}>Description</AppText>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="What is your group about?"
                placeholderTextColor={Colors.muted}
                value={form.description}
                onChangeText={value => handleInputChange('description', value)}
                multiline
                numberOfLines={3}
                editable={!loading}
              />
            </View>

            {/* Target Amount */}
            <View style={styles.fieldGroup}>
              <AppText style={styles.label}>Group Target (KES) *</AppText>
              <TextInput
                style={styles.input}
                placeholder="e.g., 1200000"
                placeholderTextColor={Colors.muted}
                keyboardType="number-pad"
                value={form.targetAmount}
                onChangeText={value => handleInputChange('targetAmount', value)}
                editable={!loading}
              />
            </View>

            {/* Contribution Amount */}
            <View style={styles.fieldGroup}>
              <AppText style={styles.label}>Contribution Amount (KES) *</AppText>
              <TextInput
                style={styles.input}
                placeholder="e.g., 10000"
                placeholderTextColor={Colors.muted}
                keyboardType="number-pad"
                value={form.contributionAmount}
                onChangeText={value => handleInputChange('contributionAmount', value)}
                editable={!loading}
              />
            </View>

            {/* Frequency */}
            <View style={styles.fieldGroup}>
              <AppText style={styles.label}>Frequency</AppText>
              <View style={styles.frequencyRow}>
                {(['weekly', 'monthly'] as const).map(freq => (
                  <Pressable
                    key={freq}
                    style={[
                      styles.frequencyBtn,
                      form.frequency === freq && styles.frequencyBtnActive,
                    ]}
                    onPress={() => handleInputChange('frequency', freq)}
                    disabled={loading}
                  >
                    <AppText
                      style={[
                        styles.frequencyBtnText,
                        form.frequency === freq && styles.frequencyBtnTextActive,
                      ]}
                    >
                      {freq.charAt(0).toUpperCase() + freq.slice(1)}
                    </AppText>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Submit Button */}
            <Pressable
              style={[styles.submitBtn, loading && { opacity: 0.6 }]}
              onPress={handleCreate}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.bg} />
              ) : (
                <AppText style={styles.submitBtnText}>Create Chama Group</AppText>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (Colors: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    container: {
      backgroundColor: Colors.bg,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      maxHeight: '95%',
      paddingBottom: 20,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
    },
    title: {
      fontSize: 20,
      fontWeight: '800',
      color: Colors.text,
      flex: 1,
    },
    content: {
      padding: Spacing.lg,
      gap: Spacing.lg,
      paddingBottom: Spacing.xl,
    },
    errorBanner: {
      backgroundColor: '#FF4444',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      borderRadius: 12,
    },
    errorText: {
      color: 'white',
      fontSize: 13,
      fontWeight: '600',
    },
    fieldGroup: {
      gap: 8,
    },
    label: {
      fontSize: 13,
      fontWeight: '700',
      color: Colors.text,
    },
    input: {
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: 12,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      color: Colors.text,
      fontSize: 14,
    },
    multilineInput: {
      paddingVertical: Spacing.lg,
      textAlignVertical: 'top',
    },
    frequencyRow: {
      flexDirection: 'row',
      gap: Spacing.md,
    },
    frequencyBtn: {
      flex: 1,
      paddingVertical: Spacing.md,
      borderRadius: 12,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      alignItems: 'center',
    },
    frequencyBtnActive: {
      backgroundColor: Colors.accent,
      borderColor: Colors.accent,
    },
    frequencyBtnText: {
      fontSize: 13,
      fontWeight: '700',
      color: Colors.muted,
    },
    frequencyBtnTextActive: {
      color: Colors.bg,
    },
    submitBtn: {
      backgroundColor: Colors.accent,
      paddingVertical: Spacing.lg,
      borderRadius: 16,
      alignItems: 'center',
      marginTop: Spacing.md,
    },
    submitBtnText: {
      color: Colors.bg,
      fontWeight: '800',
      fontSize: 15,
    },
  });
