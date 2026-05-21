import React, { useState } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { X, Megaphone, AlertCircle, Info } from 'lucide-react-native';
import { AppText, IconButton } from '../../../components';
import { Spacing, useColors } from '../../../constants';
import client from '../../../api/client';
import { API_CONFIG } from '../../../constants';

interface CreateNoticeModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateNoticeModal({ visible, onClose, onSuccess }: CreateNoticeModalProps) {
  const Colors = useColors();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState<'urgent' | 'info' | 'notice'>('info');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Missing Info', 'Please provide both a title and description.');
      return;
    }

    try {
      setLoading(true);
      await client.post(`${API_CONFIG.ENDPOINTS.NEIGHBORHOOD}/notices/`, {
        title: title.trim(),
        body: body.trim(),
        type,
      });
      onSuccess();
    } catch (error) {
      Alert.alert('Error', 'Could not create notice. Make sure you have joined an estate.');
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
            <AppText style={styles.titleText}>New Notice</AppText>
            <IconButton icon={X} color={Colors.text} onPress={onClose} />
          </View>

          <View style={styles.content}>
            <View style={styles.typeSelector}>
              <TypeTab
                label="Info"
                active={type === 'info'}
                onPress={() => setType('info')}
                icon={Info}
                Colors={Colors}
              />
              <TypeTab
                label="Alert"
                active={type === 'urgent'}
                onPress={() => setType('urgent')}
                icon={AlertCircle}
                Colors={Colors}
              />
              <TypeTab
                label="Notice"
                active={type === 'notice'}
                onPress={() => setType('notice')}
                icon={Megaphone}
                Colors={Colors}
              />
            </View>

            <TextInput
              placeholder="Notice Title"
              placeholderTextColor={Colors.muted}
              value={title}
              onChangeText={setTitle}
              style={styles.titleInput}
            />

            <TextInput
              placeholder="Tell your neighbors what's happening..."
              placeholderTextColor={Colors.muted}
              value={body}
              onChangeText={setBody}
              multiline
              numberOfLines={4}
              style={styles.bodyInput}
            />

            <Pressable
              style={[styles.submitBtn, loading && { opacity: 0.7 }]}
              onPress={handleCreate}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.bg} />
              ) : (
                <AppText style={styles.submitBtnText}>Post to Estate</AppText>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function TypeTab({ label, active, onPress, icon: Icon, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <Pressable
      onPress={onPress}
      style={[styles.typeTab, active && styles.activeTypeTab]}
    >
      <Icon size={14} color={active ? Colors.bg : Colors.muted} />
      <AppText style={[styles.typeTabText, active && styles.activeTypeText]}>{label}</AppText>
    </Pressable>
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
    paddingBottom: 40,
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
  content: {
    padding: Spacing.lg,
    gap: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  typeTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activeTypeTab: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  typeTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.muted,
  },
  activeTypeText: {
    color: Colors.bg,
  },
  titleInput: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 8,
  },
  bodyInput: {
    fontSize: 15,
    color: Colors.text,
    minHeight: 100,
    textAlignVertical: 'top',
    paddingVertical: 8,
  },
  submitBtn: {
    backgroundColor: Colors.accent,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  submitBtnText: {
    color: Colors.bg,
    fontSize: 16,
    fontWeight: '900',
  },
});
