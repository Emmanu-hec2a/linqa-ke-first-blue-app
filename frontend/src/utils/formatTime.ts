/**
 * Time formatting utilities
 */

/**
 * Format time based on when it occurred
 * - Today: "14:30"
 * - This week: "Mon"
 * - Older: "25/04"
 */
export const formatMessageTime = (date: Date | string): string => {
  const messageDate = new Date(date);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDay = new Date(
    messageDate.getFullYear(),
    messageDate.getMonth(),
    messageDate.getDate()
  );

  const diffTime = today.getTime() - messageDay.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    // Today: show time
    return messageDate.toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  if (diffDays < 7) {
    // This week: show day name
    return messageDate.toLocaleDateString('en-KE', { weekday: 'short' });
  }

  // Older: show date
  return messageDate.toLocaleDateString('en-KE', {
    month: '2-digit',
    day: '2-digit',
  });
};

/**
 * Format call duration in MM:SS
 */
export const formatCallDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

/**
 * Format timestamp for chat header
 * "Online now", "Last seen 5 minutes ago", etc.
 */
export const formatPresence = (isOnline: boolean, lastSeen?: Date): string => {
  if (isOnline) return 'Online now';
  if (!lastSeen) return 'Offline';

  const now = new Date();
  const diffMs = now.getTime() - new Date(lastSeen).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Last seen just now';
  if (diffMins < 60) return `Last seen ${diffMins}m ago`;
  if (diffHours < 24) return `Last seen ${diffHours}h ago`;
  if (diffDays < 7) return `Last seen ${diffDays}d ago`;

  return 'Last seen a while ago';
};
