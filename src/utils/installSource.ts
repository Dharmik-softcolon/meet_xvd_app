import DeviceInfo from 'react-native-device-info';

interface InstallSourceResult {
  installer: string;
  referrer: string;
  source: string;
}

/**
 * Wraps the callback-based PlayInstallReferrer API into a Promise.
 * Safely handles: emulator, sideload, missing Play Store, package issues.
 */
const getInstallReferrer = (): Promise<string> => {
  return new Promise((resolve) => {
    // Timeout after 5 seconds — don't block app startup
    const timeout = setTimeout(() => {
      console.log('[InstallSource] Referrer timeout — continuing without referrer');
      resolve('');
    }, 5000);

    try {
      // Dynamic import to prevent crash if package is not available
      const PlayInstallReferrer = require('react-native-play-install-referrer').default;

      if (!PlayInstallReferrer || typeof PlayInstallReferrer.getInstallReferrerInfo !== 'function') {
        console.log('[InstallSource] PlayInstallReferrer module not available — skipping');
        clearTimeout(timeout);
        resolve('');
        return;
      }

      PlayInstallReferrer.getInstallReferrerInfo((info: any, error: any) => {
        clearTimeout(timeout);

        if (error) {
          // This is normal on emulators and sideloaded apps
          console.log('[InstallSource] Referrer not available (expected on emulator/sideload)');
          resolve('');
          return;
        }

        if (info && info.installReferrer) {
          console.log('[InstallSource] Referrer:', info.installReferrer);
          console.log('[InstallSource] Click timestamp:', info.referrerClickTimestampSeconds);
          console.log('[InstallSource] Install timestamp:', info.installBeginTimestampSeconds);
          resolve(info.installReferrer);
        } else {
          console.log('[InstallSource] No referrer data — organic install');
          resolve('');
        }
      });
    } catch (error) {
      clearTimeout(timeout);
      // Silently handle — this is normal on emulators
      console.log('[InstallSource] Install referrer unavailable — using installer detection only');
      resolve('');
    }
  });
};

/**
 * Detect the install source of the app.
 */
export const detectInstallSource = async (): Promise<InstallSourceResult> => {
  let installer = '';
  let referrer = '';
  let source = 'unknown';

  // 1. Get installer package name
  try {
    installer = (await DeviceInfo.getInstallerPackageName()) || '';
    console.log('[InstallSource] Installer:', installer);
  } catch (error) {
    console.log('[InstallSource] Installer detection failed — using empty');
    installer = '';
  }

  // 2. Get Play Install Referrer
  referrer = await getInstallReferrer();

  // 3. Determine source
  source = determineSource(installer, referrer);
  console.log('[InstallSource] Detected source:', source);

  return { installer, referrer, source };
};

/**
 * Parse UTM parameters from referrer string
 */
const parseUTMParams = (referrer: string): Record<string, string> => {
  const params: Record<string, string> = {};
  if (!referrer) return params;

  try {
    const parts = referrer.split('&');
    for (const part of parts) {
      const [key, value] = part.split('=');
      if (key && value) {
        params[decodeURIComponent(key.trim()).toLowerCase()] =
          decodeURIComponent(value.trim()).toLowerCase();
      }
    }
  } catch (error) {
    // Invalid format
  }
  return params;
};

/**
 * Determine source from installer + referrer
 */
const determineSource = (installer: string, referrer: string): string => {
  const utm = parseUTMParams(referrer);
  const utmSource = utm['utm_source'] || '';
  const utmMedium = utm['utm_medium'] || '';
  const installerLower = (installer || '').toLowerCase();

  // Priority 1: UTM params
  if (
    utmSource.includes('facebook') ||
    utmSource.includes('fb') ||
    utmSource.includes('instagram') ||
    utmSource.includes('ig') ||
    utmSource.includes('meta')
  ) {
    return 'facebook_ads';
  }

  if (utmSource.includes('adsense')) {
    return 'adsense';
  }

  if (
    utmSource.includes('google') &&
    (utmMedium === 'cpc' || utmMedium === 'display' || utmMedium === 'ppc')
  ) {
    return 'google_ads';
  }

  if (utmSource.includes('twitter') || utmSource.includes('x.com')) {
    return 'twitter_ads';
  }

  if (utmSource.includes('tiktok') || utmSource.includes('bytedance')) {
    return 'tiktok_ads';
  }

  if (utmSource.includes('snapchat') || utmSource.includes('snap')) {
    return 'snapchat_ads';
  }

  if (utmSource.includes('youtube') || utmSource.includes('yt')) {
    return 'youtube_ads';
  }

  if (utmSource) {
    return utmSource;
  }

  // Priority 2: Installer package
  if (installerLower === 'com.android.vending') {
    return 'playstore';
  }

  if (
    installerLower === 'com.facebook.katana' ||
    installerLower === 'com.facebook.orca'
  ) {
    return 'facebook_ads';
  }

  if (
    installerLower === '' ||
    installerLower === 'null' ||
    installerLower === 'unknown' ||
    installerLower === 'com.android.packageinstaller' ||
    installerLower === 'com.google.android.packageinstaller'
  ) {
    return 'sideload';
  }

  // Priority 3: Fallback
  return 'unknown';
};