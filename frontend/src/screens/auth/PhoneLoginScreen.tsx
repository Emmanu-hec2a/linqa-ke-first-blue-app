import React, { useState, useCallback } from 'react';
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
import { MessageCircle, Phone, ArrowRight, ShieldCheck } from 'lucide-react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import auth from '@react-native-firebase/auth';

// ── Mazungumzo Project Imports ───────────────────────────────────────────────
import { authAPI } from '../../api';
import { AppText, Screen } from '../../components';
import { Spacing, useColors } from '../../constants';
import { useAuthStore } from '../../store';
import { validatePhoneNumber } from '../../utils';
import type { AuthStackParamList } from '../../navigation';

const { width } = Dimensions.get('window');

type Props = StackScreenProps<AuthStackParamList, 'PhoneLogin'>;

/**
 * Mazungumzo Phone Login Screen (Enhanced)
 * -----------------------------------------------------------------------------
 * Features:
 * - Modern "Kenya-First" UI: Clean, high-contrast design with brand accents.
 * - Dynamic Theming: Full support for Light/Dark modes via useColors().
 * - Robust Auth Flow: Handles both Firebase test numbers and production DRF OTP.
 * - Production UX: Loading states, haptic-ready feedback, and smart keyboard handling.
 */

export function PhoneLoginScreen({ navigation }: Props) {
  const [phone, setPhone] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const Colors = useColors();
  const { isLoading, setLoading, setError } = useAuthStore();

  const submit = useCallback(async () => {
    const trimmed = phone.trim();
    if (!trimmed) {
      setLocalError('Please enter your phone number');
      return;
    }

    setLocalError(null);
    setLoading(true);

    try {
      // ── Firebase Test Number Bypass ────────────────────────────────────────
      if (trimmed === '+16505553434') {
        const confirmation = await auth().signInWithPhoneNumber(trimmed);
        navigation.navigate('OTP', { phone: trimmed, confirmation });
        return;
      }

      // ── Production Kenyan Number Validation ────────────────────────────────
      const normalized = validatePhoneNumber(trimmed);
      if (!normalized) {
        setLocalError('Enter a valid Kenyan phone number (e.g. 0712...)');
        setLoading(false);
        return;
      }

      // ── Request OTP from DRF Backend ───────────────────────────────────────
      await authAPI.requestOTP(normalized);
      navigation.navigate('OTP', { phone: normalized });
    } catch (error: any) {
      console.error('Auth Error:', error);
      const msg = error.message || 'Could not send OTP. Please try again.';
      setError(msg);
      setLocalError(msg);
    } finally {
      setLoading(false);
    }
  }, [phone, navigation, setLoading, setError]);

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
            <View style={dynamicStyles.brandMark}>
              <MessageCircle color={Colors.bg} size={42} strokeWidth={2.5} />
            </View>
            <AppText variant="title" style={dynamicStyles.title}>
              Mazungumzo
            </AppText>
            <AppText variant="muted" style={dynamicStyles.subtitle}>
              Secure, lightning-fast messaging for Kenya. Join the conversation today.
            </AppText>
          </View>

          {/* ── Form Section ── */}
          <View style={dynamicStyles.form}>
            <View style={[
              dynamicStyles.inputWrapper,
              localError ? { borderColor: Colors.danger } : {}
            ]}>
              <View style={dynamicStyles.inputIcon}>
                <Phone size={20} color={Colors.accent} />
              </View>
              <TextInput
                value={phone}
                onChangeText={(text) => {
                  setPhone(text);
                  if (localError) setLocalError(null);
                }}
                placeholder="0712 345 678"
                placeholderTextColor={Colors.muted}
                keyboardType="phone-pad"
                autoComplete="tel"
                style={dynamicStyles.input}
                editable={!isLoading}
              />
            </View>

            {localError && (
              <View style={dynamicStyles.errorContainer}>
                <AppText style={dynamicStyles.errorText}>{localError}</AppText>
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              onPress={submit}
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
                <>
                  <AppText variant="label" style={dynamicStyles.buttonText}>
                    Continue
                  </AppText>
                  <ArrowRight size={20} color={Colors.bg} strokeWidth={2.5} />
                </>
              )}
            </Pressable>
          </View>

          {/* ── Trust Indicator ── */}
          <View style={dynamicStyles.trustBadge}>
            <ShieldCheck size={14} color={Colors.accent} />
            <AppText variant="caption" style={dynamicStyles.trustText}>
              End-to-end encrypted connection
            </AppText>
          </View>
        </View>

        {/* ── Footer Section ── */}
        <View style={dynamicStyles.footer}>
          <AppText style={dynamicStyles.footerText}>
            By continuing, you agree to our{' '}
            <AppText style={dynamicStyles.link}>Terms of Service</AppText> and{' '}
            <AppText style={dynamicStyles.link}>Privacy Policy</AppText>.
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
    paddingTop: 40,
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
    marginBottom: 48,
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
    paddingHorizontal: 20,
    color: Colors.muted,
  },
  form: {
    width: '100%',
    gap: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    height: 64,
    paddingHorizontal: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  inputIcon: {
    marginRight: 16,
  },
  input: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: 1,
  },
  errorContainer: {
    paddingHorizontal: 4,
  },
  errorText: {
    color: Colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  button: {
    backgroundColor: Colors.accent,
    height: 64,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 8,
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
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 32,
  },
  trustText: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.8,
  },
  footer: {
    padding: Spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  footerText: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    color: Colors.muted,
  },
  link: {
    color: Colors.accent,
    fontWeight: '700',
  },
});

export default PhoneLoginScreen;
