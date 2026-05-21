/**
 * Form and data validation utilities
 */

/**
 * Validate Kenyan phone number
 * Accepts: +254712345678, 0712345678, 254712345678
 * Returns: E.164 format (+254712345678) or null if invalid
 */
export const validatePhoneNumber = (phone: string): string | null => {
  const cleaned = phone.replace(/\D/g, '');

  if (cleaned.startsWith('254')) {
    if (cleaned.length === 12) return `+${cleaned}`;
  } else if (cleaned.startsWith('0')) {
    if (cleaned.length === 10) return `+254${cleaned.slice(1)}`;
  } else if (cleaned.length === 9) {
    return `+254${cleaned}`;
  }

  return null;
};

/**
 * Validate OTP code
 */
export const validateOTP = (code: string): boolean => {
  return /^\d{6}$/.test(code);
};

/**
 * Validate username
 */
export const validateName = (name: string): boolean => {
  return name.trim().length >= 1 && name.trim().length <= 100;
};

/**
 * Validate M-PESA amount (KES)
 */
export const validateMPesaAmount = (amount: number): boolean => {
  return amount >= 1 && amount <= 100000;
};

/**
 * Validate status text
 */
export const validateStatusText = (status: string): boolean => {
  return status.length <= 140;
};
