import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TextInput,
  View,
  StatusBar,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { ShieldCheck, ArrowLeft, RefreshCw } from 'lucide-react-native';
import type { StackScreenProps } from '@react-navigation/stack';

// ── Mazungumzo Project Imports ───────────────────────────────────────────────
import { authAPI } from '../../api';
import { AppText, Screen } from '../../components';
import { Spacing, useColors } from '../../constants';
import { useAuthStore } from '../../store';
import type { AuthStackParamList } from '../../navigation';

const { width } = Dimensions.get('window');

type Props = StackScreenProps<AuthStackParamList, 'OTP'>;

/**
 * Mazungumzo OTP Verification Screen (Enhanced)
 * -----------------------------------------------------------------------------
 * Features:
 * - Modern Segmented UI: Clean, high-contrast design for 6-digit verification.
 * - Dynamic Theming: Full support for Light/Dark modes via useColors().
 * - Smart UX: Resend countdown timer, auto-focus, and numeric optimization.
 * - Robust Logic: Handles both Firebase confirmation and DRF backend verification.
 */

export function OTPScreen({ route, navigation }: Props) {
  const { phone } = route.params;
  const [code, setCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [timer, setTimer] = useState(60);
  const inputRef = useRef<TextInput>(null);

  const Colors = useColors();
  const { isLoading, setLoading, setSession, setError: setStoreError } = useAuthStore();

  // ── Resend Timer Logic ─────────────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const verify = useCallback(async () => {
    if (code.length !== 6) {
      setLocalError('Please enter the 6-digit code');
      return;
    }

    setLoading(true);
    setLocalError(null);

    try {
      if (route.params.confirmation) {
        // Firebase Auth Flow
        const userCredential = await route.params.confirmation.confirm(code);
        const firebaseIdToken = await userCredential.user.getIdToken();
        const response = await authAPI.firebaseLogin(firebaseIdToken);
        setSession(response.access, response.refresh, response.user);
      } else {
        // DRF Backend Flow
        const response = await authAPI.verifyOTP({ phone, code });
        setSession(response.access, response.refresh, response.user);
      }
    } catch (err: any) {
      console.error('OTP Verification Error:', err);
      const message = err?.response?.data?.detail || err?.message || 'Invalid or expired code';
      setLocalError(message);
      setStoreError(message);
    } finally {
      setLoading(false);
    }
  }, [code, phone, route.params.confirmation, setLoading, setSession, setStoreError]);

  const resend = useCallback(async () => {
    if (timer > 0) return;

    setLoading(true);
    setLocalError(null);
    try {
      await authAPI.requestOTP(phone);
      setTimer(60);
      setCode('');
      setLocalError('New code sent!');
    } catch (err) {
      setLocalError('Failed to resend code. Try again.');
    } finally {
      setLoading(false);
    }
  }, [phone, timer, setLoading]);

  const dynamicStyles = createStyles(Colors);

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <StatusBar barStyle={Colors.bg === '#ffffff' ? 'dark-content' : 'light-content'} />

      {/* ── Background Decoration ── */}
      <View style={dynamicStyles.decorationContainer} pointerEvents="none">
        <View style={[dynamicStyles.blob, dynamicStyles.blob1]} />
        <View style={[dynamicStyles.blob, dynamicStyles.blob2]} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={dynamicStyles.container}
      >
        <View style={dynamicStyles.content}>
          {/* ── Header Section ── */}
          <View style={dynamicStyles.header}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ pressed }) => [dynamicStyles.backButton, pressed && { opacity: 0.6 }]}
            >
              <ArrowLeft color={Colors.text} size={28} strokeWidth={2.5} />
            </Pressable>

            <View style={dynamicStyles.brandMark}>
              <ShieldCheck color={Colors.bg} size={42} strokeWidth={2.5} />
            </View>
            <AppText variant="title" style={dynamicStyles.title}>
              Verification
            </AppText>
            <AppText variant="muted" style={dynamicStyles.subtitle}>
              Enter the 6-digit code we sent to{'\n'}
              <AppText style={dynamicStyles.phoneHighlight}>{phone}</AppText>
            </AppText>
          </View>

          {/* ── OTP Input Section ── */}
          <View style={dynamicStyles.form}>
            <View style={dynamicStyles.otpContainer}>
              <TextInput
                ref={inputRef}
                value={code}
                onChangeText={(value) => {
                  const cleaned = value.replace(/\D/g, '').slice(0, 6);
                  setCode(cleaned);
                  if (localError) setLocalError(null);
                  if (cleaned.length === 6) verify();
                }}
                placeholder="000000"
                placeholderTextColor={Colors.surface3}
                keyboardType="number-pad"
                maxLength={6}
                style={dynamicStyles.hiddenInput}
                autoFocus
                editable={!isLoading}
              />

              {/* ── Visual Segments ── */}
              <View style={dynamicStyles.segmentsContainer} pointerEvents="none">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <View
                    key={index}
                    style={[
                      dynamicStyles.segment,
                      code.length === index && dynamicStyles.activeSegment,
                      code.length > index && dynamicStyles.filledSegment,
                      localError && { borderColor: Colors.danger }
                    ]}
                  >
                    <AppText style={dynamicStyles.segmentText}>
                      {code[index] || ''}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>

            {localError && (
              <View style={dynamicStyles.errorContainer}>
                <AppText style={[
                  dynamicStyles.errorText,
                  localError === 'New code sent!' && { color: Colors.accent }
                ]}>
                  {localError}
                </AppText>
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              onPress={verify}
              style={({ pressed }) => [
                dynamicStyles.button,
                (pressed || isLoading) && { opacity: 0.9, transform: [{ scale: 0.98 }] },
                isLoading && { backgroundColor: Colors.surface3 }
              ]}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={Colors.accent} />
              ) : (
                <AppText variant="label" style={dynamicStyles.buttonText}>
                  Verify & Continue
                </AppText>
              )}
            </Pressable>

            {/* ── Resend Section ── */}
            <Pressable
              onPress={resend}
              disabled={timer > 0 || isLoading}
              style={({ pressed }) => [
                dynamicStyles.resendButton,
                pressed && { opacity: 0.6 }
              ]}
            >
              <RefreshCw size={16} color={timer > 0 ? Colors.muted : Colors.accent} />
              <AppText style={[
                dynamicStyles.resendText,
                timer > 0 ? { color: Colors.muted } : { color: Colors.accent }
              ]}>
                {timer > 0 ? `Resend code in ${timer}s` : 'Resend Code'}
              </AppText>
            </Pressable>
          </View>
        </View>

        {/* ── Footer Section ── */}
        <View style={dynamicStyles.footer}>
          <AppText style={dynamicStyles.footerText}>
            Secure end-to-end encrypted verification.
          </AppText>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────

const createStyles = (Colors: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
    paddingTop: 20,
  },
  decorationContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    zIndex: -1,
  },
  blob: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    opacity: 0.05,
  },
  blob1: {
    top: -width * 0.2,
    right: -width * 0.2,
    backgroundColor: Colors.accent,
  },
  blob2: {
    bottom: -width * 0.1,
    left: -width * 0.3,
    backgroundColor: Colors.accent,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  backButton: {
    position: 'absolute',
    left: -10,
    top: -20,
    padding: 10,
  },
  brandMark: {
    width: 84,
    height: 84,
    borderRadius: 28,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.text,
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
    color: Colors.muted,
  },
  phoneHighlight: {
    color: Colors.text,
    fontWeight: '800',
  },
  form: {
    width: '100%',
    gap: 24,
  },
  otpContainer: {
    height: 80,
    justifyContent: 'center',
  },
  hiddenInput: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0,
    zIndex: 1,
  },
  segmentsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  segment: {
    width: (width - 80) / 6,
    height: 64,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSegment: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent + '05',
  },
  filledSegment: {
    borderColor: Colors.accent,
  },
  segmentText: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.text,
  },
  errorContainer: {
    alignItems: 'center',
  },
  errorText: {
    color: Colors.danger,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  button: {
    backgroundColor: Colors.accent,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  buttonText: {
    color: Colors.bg,
    fontSize: 18,
    fontWeight: '900',
  },
  resendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  resendText: {
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    padding: Spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  footerText: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.muted,
  },
});

export default OTPScreen;
