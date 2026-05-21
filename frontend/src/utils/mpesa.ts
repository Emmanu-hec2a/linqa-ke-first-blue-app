import { Linking, Platform } from 'react-native';

const MPESA_PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.safaricom.nextgen';
const MPESA_WEB_URL = 'https://www.safaricom.co.ke/personal/m-pesa';

export function normalizeMpesaPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('254')) return digits;
  if (digits.startsWith('0')) return `254${digits.slice(1)}`;
  if (digits.length === 9) return `254${digits}`;
  return digits;
}

export async function openMpesaSend(phone: string, amount: number) {
  const cleaned = normalizeMpesaPhone(phone);
  const safeAmount = Math.round(amount);
  const url =
    Platform.OS === 'android'
      ? `mpesa://send?phone=${cleaned}&amount=${safeAmount}`
      : MPESA_WEB_URL;

  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return;
    }
    await Linking.openURL(Platform.OS === 'android' ? MPESA_PLAY_STORE_URL : MPESA_WEB_URL);
  } catch {
    await Linking.openURL(Platform.OS === 'android' ? MPESA_PLAY_STORE_URL : MPESA_WEB_URL);
  }
}
