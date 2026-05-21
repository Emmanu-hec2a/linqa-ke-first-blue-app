import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { X, Target, TrendingUp } from 'lucide-react-native';
import { AppText, IconButton } from '../../../components';
import { Spacing, useColors } from '../../../constants';
import client from '../../../api/client';
import { API_CONFIG } from '../../../constants';

interface ContributionGoalsModalProps {
  visible: boolean;
  onClose: () => void;
}

interface Goal {
  id: string;
  chama_name: string;
  target_amount: number;
  current_amount: number;
  personal_contribution_target: number;
  personal_amount_contributed: number;
  created_at: string;
}

export function ContributionGoalsModal({
  visible,
  onClose,
}: ContributionGoalsModalProps) {
  const Colors = useColors();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      fetchGoals();
    }
  }, [visible]);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await client.get(
        `${API_CONFIG.ENDPOINTS.CHAMAS}/goals/`
      );

      setGoals(response.data?.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load contribution goals');
      console.error('Error fetching goals:', err);
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(Colors);

  const renderGoal = ({ item }: { item: Goal }) => {
    const groupProgress = Math.max(
      Math.min((item.current_amount / item.target_amount) * 100, 100),
      0
    );
    const personalProgress = Math.max(
      Math.min(
        (item.personal_amount_contributed /
          item.personal_contribution_target) *
        100,
        100
      ),
      0
    );

    return (
      <View style={styles.goalCard}>
        <AppText style={styles.chamaName}>{item.chama_name}</AppText>

        {/* Group Goal */}
        <View style={styles.goalSection}>
          <View style={styles.goalHeader}>
            <View style={styles.goalTitleRow}>
              <Target size={16} color={Colors.accent} />
              <AppText variant="label" style={styles.goalTitle}>
                Group Target
              </AppText>
            </View>
            <AppText variant="label" style={styles.progressPercent}>
              {Math.round(groupProgress)}%
            </AppText>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${groupProgress}%` }]}
            />
          </View>
          <AppText variant="muted" style={styles.progressDetails}>
            {formatKes(item.current_amount)} of{' '}
            {formatKes(item.target_amount)}
          </AppText>
        </View>

        {/* Personal Goal */}
        <View style={styles.goalSection}>
          <View style={styles.goalHeader}>
            <View style={styles.goalTitleRow}>
              <TrendingUp size={16} color={Colors.accent} />
              <AppText variant="label" style={styles.goalTitle}>
                Your Target
              </AppText>
            </View>
            <AppText variant="label" style={styles.progressPercent}>
              {Math.round(personalProgress)}%
            </AppText>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${personalProgress}%` }]}
            />
          </View>
          <AppText variant="muted" style={styles.progressDetails}>
            {formatKes(item.personal_amount_contributed)} of{' '}
            {formatKes(item.personal_contribution_target)}
          </AppText>
        </View>
      </View>
    );
  };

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
            <AppText style={styles.title}>Contribution Goals</AppText>
            <IconButton icon={X} color={Colors.text} onPress={onClose} />
          </View>

          {loading ? (
            <View style={styles.centerContent}>
              <ActivityIndicator color={Colors.accent} size="large" />
            </View>
          ) : error ? (
            <View style={styles.centerContent}>
              <AppText style={styles.errorText}>{error}</AppText>
            </View>
          ) : goals.length > 0 ? (
            <FlatList
              data={goals}
              renderItem={renderGoal}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              scrollEnabled
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.centerContent}>
              <AppText variant="muted">No contribution goals yet</AppText>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

function formatKes(value: number): string {
  if (!value || isNaN(value)) return 'KES 0';
  return `KES ${Math.round(value).toLocaleString('en-KE')}`;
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
      maxHeight: '90%',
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
    listContent: {
      padding: Spacing.lg,
      gap: Spacing.md,
      paddingBottom: Spacing.xl,
    },
    centerContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: Spacing.xl,
    },
    goalCard: {
      backgroundColor: Colors.surface,
      padding: Spacing.lg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border,
      gap: Spacing.md,
    },
    chamaName: {
      fontSize: 16,
      fontWeight: '800',
      color: Colors.text,
    },
    goalSection: {
      gap: 8,
    },
    goalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    goalTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    goalTitle: {
      fontSize: 11,
      color: Colors.muted,
      textTransform: 'uppercase',
    },
    progressPercent: {
      fontSize: 12,
      color: Colors.accent,
      fontWeight: '800',
    },
    progressBar: {
      height: 6,
      backgroundColor: Colors.surface2,
      borderRadius: 3,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: Colors.accent,
    },
    progressDetails: {
      fontSize: 11,
    },
    errorText: {
      fontSize: 14,
      color: Colors.muted,
      textAlign: 'center',
    },
  });
