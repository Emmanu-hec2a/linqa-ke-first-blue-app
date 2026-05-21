import React, { useState } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { X, QrCode } from 'lucide-react-native';
import { AppText, IconButton } from '../../../components';
import { Spacing, useColors } from '../../../constants';
import client from '../../../api/client';
import { API_CONFIG } from '../../../constants';

interface GatePassModalProps {
  visible: boolean;
  onClose: () => void;
  Colors: any;
}

export function GatePassModal({ visible, onClose, Colors }: GatePassModalProps) {
  const [visitorName, setVisitorName] = useState('');
  const [loading, setLoading] = useState(false);
  const [passData, setPassData] = useState<any>(null);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      const response = await client.post(`${API_CONFIG.ENDPOINTS.NEIGHBORHOOD}/gatepass/`, {
        visitor_name: visitorName.trim(),
      });
      setPassData(response.data.data);
    } catch (error) {
      Alert.alert('Error', 'Could not generate gate pass.');
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setPassData(null);
    setVisitorName('');
    onClose();
  };

  const styles = createStyles(Colors);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={resetAndClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.qrModal}>
          <View style={styles.modalHeader}>
            <AppText style={styles.modalTitle}>Visitor Gate Pass</AppText>
            <Pressable onPress={resetAndClose}><X size={24} color={Colors.text} /></Pressable>
          </View>

          {passData ? (
            <>
              <View style={styles.qrContainer}>
                <QrCode size={200} color={Colors.text} />
                <AppText style={styles.passCode}>{passData.code}</AppText>
              </View>
              <AppText style={styles.qrInstructions}>
                Valid for: {passData.visitor_name || 'Guest'}.
                Show this code at the main gate. Valid for 24 hours.
              </AppText>
              <Pressable style={styles.primaryButton} onPress={resetAndClose}>
                <AppText style={styles.primaryButtonText}>Done</AppText>
              </Pressable>
            </>
          ) : (
            <>
              <TextInput
                placeholder="Visitor Name (Optional)"
                placeholderTextColor={Colors.muted}
                value={visitorName}
                onChangeText={setVisitorName}
                style={styles.input}
              />
              <Pressable
                style={[styles.primaryButton, loading && { opacity: 0.7 }]}
                onPress={handleGenerate}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.bg} />
                ) : (
                  <AppText style={styles.primaryButtonText}>Generate Code</AppText>
                )}
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (Colors: any) => StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  qrModal: {
    backgroundColor: Colors.surface,
    borderRadius: 32,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.text,
  },
  qrContainer: {
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 24,
    marginBottom: 20,
    alignItems: 'center',
    gap: 12,
  },
  passCode: {
    fontSize: 24,
    fontWeight: '900',
    color: '#000',
    letterSpacing: 4,
  },
  qrInstructions: {
    textAlign: 'center',
    color: Colors.muted,
    marginBottom: 24,
    lineHeight: 20,
  },
  input: {
    width: '100%',
    backgroundColor: Colors.surface2,
    borderRadius: 16,
    padding: 16,
    color: Colors.text,
    fontSize: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  primaryButton: {
    backgroundColor: Colors.accent,
    width: '100%',
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: Colors.bg,
    fontWeight: '900',
    fontSize: 16,
  },
});
