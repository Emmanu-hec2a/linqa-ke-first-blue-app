import React, { useEffect, useState, useCallback } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { X, MapPin, Check, Search, Plus } from 'lucide-react-native';
import { AppText, IconButton } from '../../../components';
import { Spacing, useColors } from '../../../constants';
import client from '../../../api/client';
import { API_CONFIG } from '../../../constants';
import { debounce } from 'lodash';

interface Estate {
  id: string;
  name: string;
  location: string;
}

interface EstateSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function EstateSelectionModal({ visible, onClose, onSuccess }: EstateSelectionModalProps) {
  const Colors = useColors();
  const [estates, setEstates] = useState<Estate[]>([]);
  const [loading, setLoading] = useState(false);
  const [joining, setJoining] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState('');

  const fetchEstates = async (query = '') => {
    try {
      setLoading(true);
      const response = await client.get(`${API_CONFIG.ENDPOINTS.NEIGHBORHOOD}/estates/`, {
        params: { q: query }
      });
      setEstates(response.data.data);
    } catch (error) {
      console.error('Error fetching estates:', error);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search to prevent excessive API calls
  const debouncedSearch = useCallback(
    debounce((nextValue: string) => fetchEstates(nextValue), 300),
    []
  );

  useEffect(() => {
    if (visible) {
      fetchEstates();
      setIsCreating(false);
      setSearchQuery('');
    }
  }, [visible]);

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    debouncedSearch(text);
  };

  const handleJoin = async (id: string) => {
    try {
      setJoining(id);
      await client.patch(`${API_CONFIG.ENDPOINTS.NEIGHBORHOOD}/join/${id}/`);
      onSuccess();
    } catch (error) {
      Alert.alert('Error', 'Could not join estate.');
    } finally {
      setJoining(null);
    }
  };

  const handleCreateEstate = async () => {
    if (!newName.trim()) {
      Alert.alert('Required', 'Please enter the estate name.');
      return;
    }

    try {
      setLoading(true);
      const response = await client.post(`${API_CONFIG.ENDPOINTS.NEIGHBORHOOD}/estates/`, {
        name: newName.trim(),
        location: newLocation.trim() || 'Kenya',
      });
      // Automatically join the newly created estate
      await handleJoin(response.data.data.id);
    } catch (error) {
      Alert.alert('Error', 'Could not register estate.');
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(Colors);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <AppText style={styles.titleText}>{isCreating ? 'Register Estate' : 'Select Estate'}</AppText>
              <AppText variant="muted" style={styles.subtitleText}>
                {isCreating ? 'Be the first to start your community' : 'Join a community near you'}
              </AppText>
            </View>
            <IconButton icon={X} color={Colors.text} onPress={onClose} />
          </View>

          {isCreating ? (
            <View style={styles.formContainer}>
              <View style={styles.inputGroup}>
                <AppText variant="label" style={styles.inputLabel}>Estate Name</AppText>
                <TextInput
                  placeholder="e.g. Nyayo Estate Embakasi"
                  placeholderTextColor={Colors.muted}
                  value={newName}
                  onChangeText={setNewName}
                  style={styles.formInput}
                  autoFocus
                />
              </View>
              <View style={styles.inputGroup}>
                <AppText variant="label" style={styles.inputLabel}>Area / County</AppText>
                <TextInput
                  placeholder="e.g. Embakasi, Nairobi"
                  placeholderTextColor={Colors.muted}
                  value={newLocation}
                  onChangeText={setNewLocation}
                  style={styles.formInput}
                />
              </View>

              <Pressable
                style={[styles.primaryButton, loading && { opacity: 0.7 }]}
                onPress={handleCreateEstate}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color={Colors.bg} /> : <AppText style={styles.primaryButtonText}>Register & Join</AppText>}
              </Pressable>

              <Pressable style={styles.backBtn} onPress={() => setIsCreating(false)}>
                <AppText style={styles.backBtnText}>Back to Search</AppText>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                  <Search size={18} color={Colors.muted} />
                  <TextInput
                    placeholder="Search by estate name or location..."
                    placeholderTextColor={Colors.muted}
                    value={searchQuery}
                    onChangeText={handleSearchChange}
                    style={styles.searchInput}
                  />
                </View>
              </View>

              <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {loading ? (
                  <ActivityIndicator color={Colors.accent} style={{ marginTop: 40 }} />
                ) : estates.length > 0 ? (
                  estates.map((estate) => (
                    <Pressable
                      key={estate.id}
                      style={({ pressed }) => [styles.estateRow, pressed && { backgroundColor: Colors.surface2 }]}
                      onPress={() => handleJoin(estate.id)}
                    >
                      <View style={styles.iconBox}>
                        <MapPin size={20} color={Colors.accent} />
                      </View>
                      <View style={styles.estateInfo}>
                        <AppText style={styles.estateName}>{estate.name}</AppText>
                        <AppText variant="muted" style={styles.estateLoc}>{estate.location}</AppText>
                      </View>
                      {joining === estate.id ? (
                        <ActivityIndicator color={Colors.accent} size="small" />
                      ) : (
                        <Check size={18} color={Colors.muted} opacity={0.3} />
                      )}
                    </Pressable>
                  ))
                ) : (
                  <View style={styles.emptyContainer}>
                    <MapPin size={40} color={Colors.muted} opacity={0.5} />
                    <AppText variant="muted" style={styles.emptyText}>
                      {searchQuery ? `No estate found matching "${searchQuery}"` : 'No estates found in your area.'}
                    </AppText>
                    <Pressable style={styles.createBtn} onPress={() => setIsCreating(true)}>
                      <Plus size={16} color={Colors.bg} />
                      <AppText style={styles.createBtnText}>Add my Estate manually</AppText>
                    </Pressable>
                  </View>
                )}
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (Colors: any) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: Colors.bg,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  titleText: {
    fontSize: 20,
    fontWeight: '800',
  },
  subtitleText: {
    fontSize: 12,
  },
  searchContainer: {
    padding: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: Colors.text,
    fontSize: 14,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: 40,
  },
  estateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: 20,
    gap: 16,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  estateInfo: {
    flex: 1,
  },
  estateName: {
    fontSize: 16,
    fontWeight: '700',
  },
  estateLoc: {
    fontSize: 13,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
    gap: 12,
  },
  emptyText: {
    textAlign: 'center',
    maxWidth: '70%',
    marginBottom: 8,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    gap: 8,
  },
  createBtnText: {
    color: Colors.bg,
    fontWeight: '800',
    fontSize: 13,
  },
  formContainer: {
    padding: Spacing.lg,
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 10,
  },
  formInput: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    color: Colors.text,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  primaryButton: {
    backgroundColor: Colors.accent,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  primaryButtonText: {
    color: Colors.bg,
    fontSize: 16,
    fontWeight: '900',
  },
  backBtn: {
    alignItems: 'center',
  },
  backBtnText: {
    color: Colors.muted,
    fontWeight: '700',
    fontSize: 13,
  }
});
