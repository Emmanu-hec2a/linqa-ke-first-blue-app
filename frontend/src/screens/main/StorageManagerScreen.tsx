import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Pressable, Alert } from 'react-native';
import { ChevronLeft, Database, HardDrive, Trash2, PieChart, ShieldAlert } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useUIStore } from '../../store';

export function StorageManagerScreen() {
  const navigation = useNavigation<any>();
  const mediaAutoDelete = useUIStore((state) => state.mediaAutoDelete);
  const setMediaAutoDelete = useUIStore((state) => state.setMediaAutoDelete);

  const [clearing, setClearing] = useState(false);

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will remove temporary files like thumbnails. Your messages and original media won\'t be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          onPress: () => {
            setClearing(true);
            setTimeout(() => {
              setClearing(false);
              Alert.alert('Success', 'Cache cleared. 42 MB freed.');
            }, 1500);
          },
          style: 'destructive'
        },
      ]
    );
  };

  const cycleAutoDelete = () => {
    const options: ('never' | '30d' | '60d')[] = ['never', '30d', '60d'];
    const currentIdx = options.indexOf(mediaAutoDelete);
    const nextIdx = (currentIdx + 1) % options.length;
    setMediaAutoDelete(options[nextIdx]);
  };

  const formatAutoDelete = (val: string) => {
    if (val === 'never') return 'Never';
    if (val === '30d') return 'After 30 days';
    return 'After 60 days';
  };

  return (
    <Screen>
      <AppHeader
        title="Storage"
        left={<IconButton icon={ChevronLeft} color={Colors.text} onPress={() => navigation.goBack()} />}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* ── Storage Overview ── */}
        <View style={styles.usageCard}>
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Database color={Colors.accent} size={24} />
            </View>
            <View style={styles.headerText}>
              <AppText variant="subtitle">Device Storage</AppText>
              <AppText variant="muted">1.2 GB used by Mazungumzo</AppText>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: '40%' }]} />
              <View style={[styles.progressSecondary, { width: '25%' }]} />
            </View>
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: Colors.accent }]} />
                <AppText variant="caption">Media (480MB)</AppText>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: Colors.muted }]} />
                <AppText variant="caption">Cache (210MB)</AppText>
              </View>
            </View>
          </View>
        </View>

        {/* ── Actions ── */}
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Management</AppText>

          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            onPress={handleClearCache}
          >
            <Trash2 color={Colors.danger} size={20} />
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Clear Cache</AppText>
              <AppText variant="muted">Remove temporary files</AppText>
            </View>
          </Pressable>

          <Divider />

          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            onPress={cycleAutoDelete}
          >
            <ShieldAlert color={Colors.accent} size={20} />
            <View style={styles.rowMain}>
              <AppText style={styles.rowTitle}>Auto-delete Old Media</AppText>
              <AppText variant="muted">{formatAutoDelete(mediaAutoDelete)}</AppText>
            </View>
          </Pressable>
        </View>

        {/* ── Details ── */}
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Details</AppText>
          <StorageItem title="Images" size="280 MB" icon={PieChart} />
          <Divider />
          <StorageItem title="Videos" size="140 MB" icon={PieChart} />
          <Divider />
          <StorageItem title="Voice Messages" size="60 MB" icon={PieChart} />
        </View>

        <View style={styles.infoBox}>
          <AppText variant="muted" style={styles.infoText}>
            Large media files are compressed by default to save space and data on ultra-efficient Kenyan networks.
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}

function StorageItem({ title, size, icon: Icon }: any) {
  return (
    <View style={styles.row}>
      <View style={styles.smallIconBox}>
        <Icon color={Colors.muted} size={18} />
      </View>
      <View style={styles.rowMain}>
        <AppText style={styles.rowTitle}>{title}</AppText>
      </View>
      <AppText style={styles.sizeText}>{size}</AppText>
    </View>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: {
    paddingBottom: 100,
  },
  usageCard: {
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    padding: Spacing.xl,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(62, 207, 173, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  progressContainer: {
    gap: 16,
  },
  progressBar: {
    height: 12,
    backgroundColor: Colors.surface2,
    borderRadius: 6,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
  },
  progressSecondary: {
    height: '100%',
    backgroundColor: Colors.muted,
    opacity: 0.3,
  },
  legend: {
    flexDirection: 'row',
    gap: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    fontSize: 12,
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    gap: 16,
  },
  rowMain: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  sizeText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
    opacity: 0.6,
  },
  smallIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: Colors.surface2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },
  infoBox: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  infoText: {
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.6,
    maxWidth: '80%',
  },
});
