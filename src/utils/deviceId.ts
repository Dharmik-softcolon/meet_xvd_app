import DeviceInfo from 'react-native-device-info';

let cachedDeviceId: string | null = null;

/**
 * Gets a persistent unique device ID using react-native-device-info.
 * Falls back to generated ID if DeviceInfo fails.
 */
export const getDeviceId = async (): Promise<string> => {
  if (cachedDeviceId) return cachedDeviceId;

  try {
    // getUniqueId() returns a persistent ID (ANDROID_ID on Android)
    const uniqueId = await DeviceInfo.getUniqueId();
    if (uniqueId && uniqueId !== 'unknown') {
      cachedDeviceId = uniqueId;
      return cachedDeviceId;
    }
  } catch (error) {
    console.warn('[DeviceId] DeviceInfo.getUniqueId() failed, using fallback');
  }

  // Fallback: generate a random ID
  cachedDeviceId = `FALLBACK-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return cachedDeviceId;
};

/**
 * Synchronous getter — returns cached ID or temporary placeholder.
 * Use getDeviceId() (async) for reliable ID.
 */
export const getDeviceIdSync = (): string => {
  return cachedDeviceId || `TEMP-${Date.now().toString(36)}`;
};

/**
 * Initialize device ID on app start.
 * Call this once in App.tsx before anything else.
 */
export const initDeviceId = async (): Promise<string> => {
  return getDeviceId();
};