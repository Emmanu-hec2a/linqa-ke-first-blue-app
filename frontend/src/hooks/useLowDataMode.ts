import { useUIStore } from '../store';

export function useLowDataMode() {
  return useUIStore((state) => state.isLowDataMode);
}
