import React, { useCallback, useEffect, useState, useRef } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  LayoutAnimation,
} from 'react-native';
import {
  ChevronLeft,
  TrendingUp,
  Users,
  Calendar,
  Plus,
  ArrowRight,
  Target,
  FileText,
  Info,
  AlertCircle,
} from 'lucide-react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

// ── Mazungumzo Project Imports ───────────────────────────────────────────────
import client from '../../api/client';
import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { API_CONFIG, Spacing, useColors } from '../../constants';
import { CreateChamaModal } from './modals/CreateChamaModal';
import { PayoutScheduleModal } from './modals/PayoutScheduleModal';
import { ContributionGoalsModal } from './modals/ContributionGoalsModal';
import { GroupLedgerModal } from './modals/GroupLedgerModal';
import { InvitesModal } from './modals/InvitesModal';

/**
 * Mazungumzo Chama Hub (Production-Ready)
 * 
 * Features:
 * ✓ Managed Micro-savings: Track group funds and individual contributions.
 * ✓ Payout Scheduling: Automated rotation and payout tracking.
 * ✓ Group Ledger: Transparent financial history for all members.
 * ✓ Dynamic Theming: Full support for Light/Dark modes via useColors().
 * ✓ Authenticated API: Secure communication with the DRF backend.
 * ✓ Production Error Handling: Retry logic, network errors, fallbacks.
 * ✓ Real-time Refresh: Pull-to-refresh with proper state management.
 * ✓ Type-safe: Full TypeScript integration with API models.
 */

// API Response Types (matching Django serializers)
interface APIChama {
  id: string;
  name: string;
  description?: string;
  members_count: number;
  target_amount: number;
  contribution_amount: number;
  frequency: 'weekly' | 'monthly';
  created_at: string;
}

interface APISummary {
  total_contributions: number;
  active_groups_count: number;
}

// Normalized internal types
interface ChamaGroup {
  id: string;
  name: string;
  membersCount: number;
  targetAmount: number;
  currentAmount: number;
  progress: number;
  nextPayout: string;
  avatar: string;
  contributionAmount: number;
  frequency: 'weekly' | 'monthly';
}

interface ChamaSummary {
  totalContributions: number;
  activeGroupsCount: number;
}

interface ChamaHubState {
  summary: ChamaSummary;
  groups: ChamaGroup[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  retryCount: number;
}

const INITIAL_STATE: ChamaHubState = {
  summary: { totalContributions: 0, activeGroupsCount: 0 },
  groups: [],
  loading: true,
  refreshing: false,
  error: null,
  retryCount: 0,
};

const MAX_RETRIES = 2;
const RETRY_DELAY = 1000; // ms

export function ChamaHubScreen() {
  const navigation = useNavigation<any>();
  const Colors = useColors();

  const [state, setState] = useState<ChamaHubState>(INITIAL_STATE);
  const retryTimeoutRef = useRef<NodeJS.Timeout>();

  // Modal states
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [selectedGroupName, setSelectedGroupName] = useState<string>('');

  // Focus effect: reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (state.groups.length === 0 && !state.loading) {
        fetchChamaData();
      }
      return () => {
        if (retryTimeoutRef.current) {
          clearTimeout(retryTimeoutRef.current);
        }
      };
    }, [state.groups.length, state.loading])
  );

  // Initial load on mount
  useEffect(() => {
    fetchChamaData();
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  const fetchChamaData = useCallback(async (isRefresh = false, retryAttempt = 0) => {
    try {
      if (isRefresh) {
        setState(prev => ({ ...prev, refreshing: true, error: null }));
      } else if (retryAttempt === 0) {
        setState(prev => ({ ...prev, loading: true, error: null }));
      }

      // Fetch summary and groups in parallel
      const [summaryRes, groupsRes] = await Promise.all([
        client.get(`${API_CONFIG.ENDPOINTS.CHAMAS}/summary/`),
        client.get(`${API_CONFIG.ENDPOINTS.CHAMAS}/list/`),
      ]);

      // Normalize API responses
      const summary: ChamaSummary = {
        totalContributions: summaryRes.data?.data?.total_contributions ?? 0,
        activeGroupsCount: summaryRes.data?.data?.active_groups_count ?? 0,
      };

      const groups: ChamaGroup[] = (groupsRes.data?.data ?? []).map(normalizeGroup);

      // Animate state change for better UX
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

      setState(prev => ({
        ...prev,
        summary,
        groups,
        loading: false,
        refreshing: false,
        error: null,
        retryCount: 0,
      }));
    } catch (error: any) {
      console.error('Chama Hub fetch error:', {
        message: error.message,
        status: error.response?.status,
        attempt: retryAttempt,
      });

      // Handle retries for network errors
      if (retryAttempt < MAX_RETRIES && isNetworkError(error)) {
        retryTimeoutRef.current = setTimeout(() => {
          fetchChamaData(isRefresh, retryAttempt + 1);
        }, RETRY_DELAY * (retryAttempt + 1));

        setState(prev => ({
          ...prev,
          loading: false,
          refreshing: false,
          retryCount: retryAttempt + 1,
        }));
        return;
      }

      // Set error state
      const errorMessage = getErrorMessage(error);
      setState(prev => ({
        ...prev,
        loading: false,
        refreshing: false,
        error: errorMessage,
        retryCount: 0,
      }));
    }
  }, []);

  const handleRefresh = useCallback(() => {
    fetchChamaData(true);
  }, [fetchChamaData]);

  const handleRetry = useCallback(() => {
    fetchChamaData();
  }, [fetchChamaData]);

  const handleCreateGroup = useCallback(() => {
    setActiveModal('createChama');
  }, []);

  const handleGroupPress = useCallback((group: ChamaGroup) => {
    navigation.navigate('ChamaDetails', {
      groupId: group.id,
      groupName: group.name
    });
  }, [navigation]);

  const handleToolPress = useCallback((tool: string) => {
    setActiveModal(tool);
  }, []);

  const dynamicStyles = createStyles(Colors);

  // Render content based on state
  const renderContent = () => {
    // Error state with retry
    if (state.error && state.groups.length === 0) {
      return (
        <View style={dynamicStyles.errorContainer}>
          <AlertCircle size={48} color={Colors.muted} />
          <AppText style={dynamicStyles.errorTitle}>Unable to Load Groups</AppText>
          <AppText variant="muted" style={dynamicStyles.errorText}>{state.error}</AppText>
          {state.retryCount > 0 && (
            <AppText variant="caption" style={dynamicStyles.retryText}>
              Attempt {state.retryCount} of {MAX_RETRIES}...
            </AppText>
          )}
          <Pressable
            style={dynamicStyles.retryBtn}
            onPress={handleRetry}
            disabled={state.retryCount > 0}
          >
            <AppText style={dynamicStyles.retryBtnText}>
              {state.retryCount > 0 ? 'Retrying...' : 'Try Again'}
            </AppText>
          </Pressable>
        </View>
      );
    }

    // Empty state
    if (!state.loading && state.groups.length === 0) {
      return (
        <View style={dynamicStyles.emptyState}>
          <Users size={40} color={Colors.muted} />
          <AppText variant="muted" style={dynamicStyles.emptyText}>
            You haven't joined any Chamas yet.
          </AppText>
          <Pressable style={dynamicStyles.createBtn} onPress={handleCreateGroup}>
            <AppText style={dynamicStyles.createBtnText}>Start a Group</AppText>
          </Pressable>
        </View>
      );
    }

    // Loading state
    if (state.loading && state.groups.length === 0) {
      return <ActivityIndicator color={Colors.accent} style={{ marginVertical: 40 }} />;
    }

    // Groups list
    return (
      <>
        {state.groups.map(group => (
          <ChamaCard
            key={group.id}
            group={group}
            onPress={() => handleGroupPress(group)}
            Colors={Colors}
          />
        ))}
      </>
    );
  };

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <AppHeader
        title="Chama Hub"
        subtitle="Managed micro-savings"
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
        right={
          <IconButton
            icon={Plus}
            color={Colors.accent}
            onPress={handleCreateGroup}
          />
        }
      />

      <ScrollView
        contentContainerStyle={dynamicStyles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={state.refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.accent}
          />
        }
      >
        {/* ── Active Chamas Summary ── */}
        <View style={dynamicStyles.summarySection}>
          <View style={dynamicStyles.summaryCard}>
            <View style={dynamicStyles.summaryInfo}>
              <AppText 
                variant="label" 
                style={dynamicStyles.summaryLabel} 
                numberOfLines={1}
              >
                Total Contributions
              </AppText>
              <AppText 
                style={dynamicStyles.summaryAmount} 
                numberOfLines={1} 
                adjustsFontSizeToFit
              >
                {formatKes(state.summary.totalContributions)}
              </AppText>
            </View>
            <View style={dynamicStyles.activePill}>
              <AppText style={dynamicStyles.activeText}>
                {state.summary.activeGroupsCount} Active
              </AppText>
            </View>
          </View>
        </View>

        {/* ── Group List ── */}
        <View style={dynamicStyles.section}>
          <AppText variant="label" style={dynamicStyles.sectionTitle}>My Groups</AppText>
          {renderContent()}
        </View>

        {/* ── Tools Grid ── */}
        {state.groups.length > 0 && (
          <View style={dynamicStyles.toolsGrid}>
            <ToolItem
              icon={Calendar}
              title="Payout Schedule"
              Colors={Colors}
              onPress={() => handleToolPress('schedule')}
            />
            <ToolItem
              icon={FileText}
              title="Group Ledger"
              Colors={Colors}
              onPress={() => handleToolPress('ledger')}
            />
            <ToolItem
              icon={Target}
              title="Contribution Goals"
              Colors={Colors}
              onPress={() => handleToolPress('goals')}
            />
            <ToolItem
              icon={Users}
              title="Invites"
              Colors={Colors}
              onPress={() => handleToolPress('invites')}
            />
          </View>
        )}

        {/* ── Info Box ── */}
        <View style={dynamicStyles.infoBox}>
          <Info size={16} color={Colors.muted} style={{ marginBottom: 8 }} />
          <AppText variant="muted" style={dynamicStyles.infoText}>
            Chama Hub automates your group ledgers and reminders, ensuring complete
            transparency for all members.
          </AppText>
        </View>
      </ScrollView>

      {/* ── Modals ── */}
      <CreateChamaModal
        visible={activeModal === 'createChama'}
        onClose={() => setActiveModal(null)}
        onSuccess={() => {
          setActiveModal(null);
          fetchChamaData();
        }}
      />
      <PayoutScheduleModal
        visible={activeModal === 'schedule'}
        onClose={() => setActiveModal(null)}
      />
      <ContributionGoalsModal
        visible={activeModal === 'goals'}
        onClose={() => setActiveModal(null)}
      />
      <GroupLedgerModal
        visible={activeModal === 'ledger'}
        onClose={() => setActiveModal(null)}
      />
      <InvitesModal
        visible={activeModal === 'invites'}
        onClose={() => setActiveModal(null)}
        onRefresh={() => fetchChamaData()}
      />
    </Screen>
  );
}

// ── Sub-components ───────────────────────────────────────────────────────────

interface ChamaCardProps {
  group: ChamaGroup;
  onPress: () => void;
  Colors: any;
}

function ChamaCard({ group, onPress, Colors }: ChamaCardProps) {
  const styles = createStyles(Colors);

  return (
    <Pressable
      style={({ pressed }) => [styles.chamaCard, pressed && { opacity: 0.8 }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${group.name} chama group with ${group.membersCount} members`}
    >
      <View style={styles.chamaHeader}>
        <View style={styles.chamaIcon}>
          <AppText style={styles.chamaAvatarText}>{group.avatar}</AppText>
        </View>
        <View style={styles.chamaMain}>
          <AppText style={styles.chamaName}>{group.name}</AppText>
          <AppText variant="muted" style={styles.chamaMembers}>
            {group.membersCount} members · Goal: {formatKes(group.targetAmount)}
          </AppText>
        </View>
        <ArrowRight size={18} color={Colors.muted} />
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <AppText variant="caption" style={styles.progressLabel}>Progress</AppText>
          <AppText variant="caption" style={styles.progressValue}>
            {Math.round(group.progress * 100)}%
          </AppText>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.max(Math.min(group.progress * 100, 100), 0)}%` },
            ]}
          />
        </View>
        <View style={styles.payoutRow}>
          <TrendingUp size={14} color={Colors.accent} />
          <AppText style={styles.payoutText}>{group.nextPayout}</AppText>
        </View>
      </View>
    </Pressable>
  );
}

interface ToolItemProps {
  icon: any;
  title: string;
  Colors: any;
  onPress: () => void;
}

function ToolItem({ icon: Icon, title, Colors, onPress }: ToolItemProps) {
  const styles = createStyles(Colors);

  return (
    <Pressable
      style={({ pressed }) => [styles.toolItem, pressed && { opacity: 0.8 }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={styles.toolIcon}>
        <Icon size={22} color={Colors.accent} />
      </View>
      <AppText variant="label" style={styles.toolTitle}>
        {title}
      </AppText>
    </Pressable>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Normalize backend API response to internal type
 */
function normalizeGroup(raw: APIChama): ChamaGroup {
  // Calculate progress based on contribution target
  const targetPerChama = raw.target_amount;
  const progress = Math.min((raw.contribution_amount / targetPerChama) * 100, 100) / 100;

  return {
    id: String(raw.id),
    name: raw.name || 'Unknown Group',
    membersCount: Math.max(raw.members_count || 0, 1),
    targetAmount: Number(raw.target_amount) || 0,
    currentAmount: Number(raw.contribution_amount) || 0,
    progress: Math.max(Math.min(progress, 1), 0), // Clamp 0-1
    nextPayout: calculateNextPayout(new Date(raw.created_at), raw.frequency),
    avatar: (raw.name || 'G').charAt(0).toUpperCase(),
    contributionAmount: Number(raw.contribution_amount) || 0,
    frequency: raw.frequency || 'monthly',
  };
}

/**
 * Calculate next payout date based on group creation and frequency
 */
function calculateNextPayout(createdAt: Date, frequency: string): string {
  const today = new Date();
  const daysUntilPayout = frequency === 'weekly' ? 7 : 30;
  const nextDate = new Date(createdAt);
  nextDate.setDate(nextDate.getDate() + daysUntilPayout);

  const daysFromNow = Math.ceil(
    (nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysFromNow <= 0) return 'Coming soon';
  if (daysFromNow === 1) return 'Tomorrow';
  if (daysFromNow <= 7)
    return `In ${daysFromNow} days`;
  return nextDate.toLocaleDateString('en-KE', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format number as KES currency
 */
function formatKes(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return 'KES 0';
  try {
    return `KES ${Math.round(value).toLocaleString('en-KE')}`;
  } catch {
    return `KES 0`;
  }
}

/**
 * Check if error is network-related (retry-able)
 */
function isNetworkError(error: any): boolean {
  if (!error.response) {
    // Network error or timeout
    return true;
  }
  // Retry on server errors (5xx)
  return error.response?.status >= 500;
}

/**
 * Extract human-readable error message
 */
function getErrorMessage(error: any): string {
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'Request timeout. Check your internet connection.';
    }
    return 'Network error. Please check your connection.';
  }

  const status = error.response?.status;
  const data = error.response?.data;

  switch (status) {
    case 401:
      return 'Authentication failed. Please log in again.';
    case 403:
      return 'You do not have permission to view this.';
    case 404:
      return 'Resource not found.';
    case 429:
      return 'Too many requests. Please try again later.';
    case 500:
    case 502:
    case 503:
      return 'Server error. Please try again.';
    default:
      return data?.detail || data?.message || 'Unable to load groups. Please try again.';
  }
}

// ── Styles ───────────────────────────────────────────────────────────────────

const createStyles = (Colors: any) =>
  StyleSheet.create({
    content: {
      paddingBottom: 100,
    },
    summarySection: {
      padding: Spacing.lg,
    },
    summaryCard: {
      backgroundColor: Colors.surface,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.xl,
      minHeight: 104,
      borderRadius: 28,
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    summaryInfo: {
      flex: 1,
      minWidth: 0,
    },
    summaryLabel: {
      fontSize: 10,
      lineHeight: 13,
      color: Colors.muted,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    summaryAmount: {
      fontSize: 24,
      fontWeight: '900',
      lineHeight: 31,
      marginTop: 4,
      color: Colors.text,
    },
    activePill: {
      backgroundColor: Colors.accentDim,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 16,
      maxWidth: 116,
    },
    activeText: {
      color: Colors.accent,
      fontSize: 10,
      lineHeight: 13,
      fontWeight: '700',
    },
    section: {
      paddingHorizontal: Spacing.lg,
    },
    sectionTitle: {
      fontSize: 13,
      color: Colors.accent,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: Spacing.lg,
      marginLeft: 4,
    },
    chamaCard: {
      backgroundColor: Colors.surface,
      borderRadius: 24,
      padding: Spacing.lg,
      marginBottom: Spacing.lg,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    chamaHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    chamaIcon: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: Colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chamaAvatarText: {
      fontSize: 18,
      fontWeight: '800',
      color: Colors.accent,
    },
    chamaMain: {
      flex: 1,
    },
    chamaName: {
      fontSize: 17,
      fontWeight: '800',
      color: Colors.text,
    },
    chamaMembers: {
      fontSize: 12,
      marginTop: 2,
      color: Colors.muted,
    },
    progressSection: {
      marginTop: Spacing.lg,
      gap: 8,
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressLabel: {
      color: Colors.muted,
      fontSize: 11,
    },
    progressValue: {
      color: Colors.text,
      fontWeight: '700',
      fontSize: 11,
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
    payoutRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 2,
    },
    payoutText: {
      fontSize: 12,
      fontWeight: '700',
      color: Colors.accent,
    },
    toolsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: Spacing.md,
      gap: Spacing.md,
    },
    toolItem: {
      flex: 1,
      minWidth: '45%',
      backgroundColor: Colors.surface,
      padding: Spacing.lg,
      borderRadius: 24,
      alignItems: 'center',
      gap: 10,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    toolIcon: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: Colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toolTitle: {
      fontSize: 13,
      textAlign: 'center',
      color: Colors.text,
    },
    infoBox: {
      padding: Spacing.xl,
      alignItems: 'center',
    },
    infoText: {
      textAlign: 'center',
      fontSize: 12,
      lineHeight: 18,
      maxWidth: '85%',
      color: Colors.muted,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 40,
      gap: 12,
    },
    emptyText: {
      textAlign: 'center',
    },
    createBtn: {
      backgroundColor: Colors.accent,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
      marginTop: 8,
    },
    createBtnText: {
      color: Colors.bg,
      fontWeight: '800',
    },
    errorContainer: {
      alignItems: 'center',
      paddingVertical: 60,
      gap: 16,
    },
    errorTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: Colors.text,
    },
    errorText: {
      fontSize: 13,
      textAlign: 'center',
      maxWidth: '80%',
    },
    retryText: {
      fontSize: 11,
      color: Colors.muted,
      marginTop: 8,
    },
    retryBtn: {
      backgroundColor: Colors.accent,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 20,
      marginTop: 12,
    },
    retryBtnText: {
      color: Colors.bg,
      fontWeight: '800',
      fontSize: 13,
    },
  });

export default ChamaHubScreen;
