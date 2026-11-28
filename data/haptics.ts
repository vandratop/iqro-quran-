export const HAPTICS_STORAGE_KEY = 'iqro_haptics_enabled';

export type HapticPreset = 'tap' | 'success' | 'error';

const PRESET_PATTERNS: Record<HapticPreset, number[]> = {
  tap: [12],
  success: [20, 45, 25],
  error: [60, 35, 60],
};

export function isHapticsSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export function isHapticsEnabled(): boolean {
  try {
    const saved = localStorage.getItem(HAPTICS_STORAGE_KEY);
    return saved === null ? true : saved !== 'false';
  } catch {
    return true;
  }
}

export function setHapticsEnabledStorage(enabled: boolean): void {
  try {
    localStorage.setItem(HAPTICS_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}

export function triggerHaptic(
  presetOrPattern: HapticPreset | VibratePattern = 'tap',
  bypassEnabledCheck: boolean = false
): boolean {
  if (!isHapticsSupported()) return false;
  if (!bypassEnabledCheck && !isHapticsEnabled()) return false;

  const pattern: VibratePattern =
    typeof presetOrPattern === 'string'
      ? PRESET_PATTERNS[presetOrPattern]
      : presetOrPattern;

  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}
