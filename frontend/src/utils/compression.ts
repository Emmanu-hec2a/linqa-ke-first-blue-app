/**
 * Image and media compression utilities
 */

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'JPEG' | 'PNG';
}

/**
 * Compress image for low-data mode
 * Default: 600px wide, 70% quality (JPEG)
 */
export const compressImage = (
  uri: string,
  options: CompressionOptions = {}
): Promise<{
  uri: string;
  width: number;
  height: number;
  size: number;
}> => {
  const {
    maxWidth = 600,
    maxHeight = 1200,
    quality = 0.7,
    format = 'JPEG',
  } = options;

  // Placeholder — implementation depends on react-native-image-resizer
  return Promise.resolve({
    uri,
    width: maxWidth,
    height: maxHeight,
    size: 0,
  });
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
