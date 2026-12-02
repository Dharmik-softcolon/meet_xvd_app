import { Linking, NativeModules, Platform } from 'react-native';
import InAppBrowser from 'react-native-inappbrowser-reborn';
import { useStore, areAdsAllowed } from '../store/useStore';

const normalizeUrl = (rawUrl: string): string => {
  const url = rawUrl.trim();
  if (!url) return url;

  // If the URL has no scheme, assume https.
  if (!/^[a-z][a-z0-9+.-]*:/.test(url)) {
    if (url.startsWith('//')) return `https:${url}`;
    return `https://${url}`;
  }

  return url;
};

let isAvailableCached: boolean | null = null;
export const isCCTAvailable = async (): Promise<boolean> => {
  if (isAvailableCached !== null) return isAvailableCached;
  try {
    isAvailableCached = await InAppBrowser.isAvailable();
  } catch {
    isAvailableCached = false;
  }
  return isAvailableCached;
};

/**
 * Pre-warms Chrome Custom Tab and pre-fetches upcoming URLs in the background.
 * This ensures the browser has already resolved DNS, performed SSL handshakes,
 * and rendered the page so that when Tab 2 opens, it appears immediately without
 * taking time or showing a blank/loading screen.
 */
export const prewarmCCT = (mostLikelyUrl?: string, otherUrls: string[] = []): void => {
  try {
    InAppBrowser.warmup();
    if (mostLikelyUrl) {
      const cleanUrl = normalizeUrl(mostLikelyUrl);
      const cleanOthers = otherUrls.map(normalizeUrl).filter(Boolean);
      InAppBrowser.mayLaunchUrl(cleanUrl, cleanOthers);
    }
  } catch (e) {
    // ignore if warmup/mayLaunchUrl not supported on device
  }
};

/**
 * Opens a URL in Chrome Custom Tab (CCT).
 * Resolves when the user closes the Custom Chrome Tab.
 * Falls back to device browser if CCT not available.
 */
export const openCCTURL = async (
  url: string,
  isSubsequentTab: boolean = false,
): Promise<void> => {
  if (!url) {
    console.warn('[openCCT] No URL provided');
    return;
  }

  const targetUrl = normalizeUrl(url);

  try {
    if (Platform.OS === 'android' && NativeModules.LauncherModule?.setCctActive) {
      NativeModules.LauncherModule.setCctActive(true);
    }
    const isAvailable = await isCCTAvailable();

    if (isAvailable) {
      await InAppBrowser.open(targetUrl, {
        showTitle: true,
        toolbarColor: '#FFD700',
        secondaryToolbarColor: '#FFA500',
        enableUrlBarHiding: true,
        enableDefaultShare: false,
        forceCloseOnRedirection: false,
        animations: {
          startEnter: 'slide_in_right',
          startExit: 'slide_out_left',
          endEnter: 'slide_in_left',
          endExit: 'slide_out_right',
        },
        dismissButtonStyle: 'close',
        preferredBarTintColor: '#FFD700',
        preferredControlTintColor: '#FFFFFF',
        readerMode: false,
        animated: true,
        modalPresentationStyle: 'fullScreen',
      });
      return;
    }
  } catch (error) {
    console.warn('[openCCT] InAppBrowser error, falling back to Linking:', error);
  } finally {
    if (Platform.OS === 'android' && NativeModules.LauncherModule?.setCctActive) {
      setTimeout(() => {
        NativeModules.LauncherModule.setCctActive(false);
      }, 500);
    }
  }

  try {
    await Linking.openURL(targetUrl);
  } catch (err) {
    console.error('[openCCT] Error opening URL via Linking:', err);
  }
};

/**
 * Helper to pick N random URLs from candidate URLs (array or string).
 * Ensures random selection, prioritizing distinct URLs where possible.
 */
export const pickRandomUrls = (
  urls?: string[] | string,
  count: number = 2,
  fallbackUrl: string = 'https://thekidswear.in/'
): string[] => {
  const targetCount = Math.max(0, Number(count) || 0);
  if (targetCount <= 0) return [];

  let list: string[] = [];
  if (Array.isArray(urls) && urls.length > 0) {
    list = urls.map(u => String(u).trim()).filter(Boolean);
  } else if (typeof urls === 'string' && urls.trim()) {
    list = urls.split(/[,\n]/).map(u => u.trim()).filter(Boolean);
  }

  if (list.length === 0) {
    list = [fallbackUrl];
  }

  // Shuffle candidate URLs randomly
  const shuffled = [...list].sort(() => Math.random() - 0.5);

  const selected: string[] = [];
  for (let i = 0; i < targetCount; i++) {
    if (i < shuffled.length) {
      selected.push(shuffled[i]);
    } else {
      // If count > available distinct URLs, pick randomly from list
      const randomIdx = Math.floor(Math.random() * list.length);
      selected.push(list[randomIdx]);
    }
  }

  return selected;
};

/**
 * Runs an N-step sequential Custom Chrome Tab session using random URLs from DB:
 * - count = 0: Does not open any CCT (immediately resolves).
 * - count = 1: Opens 1 random CCT -> user closes -> resolves immediately.
 * - count > 1: Opens Tab 1 while pre-warming Tab 2 in the background.
 *              When user closes Tab 1, Tab 2 opens DIRECTLY without taking time,
 *              without any artificial delay (0ms pause), and without showing
 *              intermediate loading states.
 */
export const openRandomSequentialCCT = async (
  candidateUrls?: string[] | string,
  count: number = 2,
  fallbackUrls: string[] = ['https://thekidswear.in/']
): Promise<void> => {
  const targetCount = Math.max(0, Number(count) || 0);
  if (targetCount === 0) {
    console.log('[openRandomSequentialCCT] count is 0, skipping CCT');
    return;
  }

  const urlsToOpen = pickRandomUrls(
    candidateUrls && (Array.isArray(candidateUrls) ? candidateUrls.length > 0 : Boolean(candidateUrls))
      ? candidateUrls
      : fallbackUrls,
    targetCount,
    fallbackUrls[0] || 'https://thekidswear.in/'
  );

  if (urlsToOpen.length === 0) return;

  // On Android:
  // Launch tabs via native stacked Custom Chrome Tabs in the Android activity task stack.
  // - When count = 1: opens 1 CCT cleanly.
  // - When count > 1: Tab 2 is placed directly underneath Tab 1, so when the user closes Tab 1,
  //   Tab 2 appears IMMEDIATELY with 0ms delay and zero app loading/screen flash.
  // Resolves the promise when the user closes the last tab and returns to the app,
  // allowing the step to cleanly advance to the next step.
  if (
    Platform.OS === 'android' &&
    NativeModules.LauncherModule &&
    typeof NativeModules.LauncherModule.openStackedCustomTabs === 'function'
  ) {
    try {
      console.log(`[openRandomSequentialCCT] Opening ${urlsToOpen.length} CCT(s) natively:`, urlsToOpen);
      await NativeModules.LauncherModule.openStackedCustomTabs(urlsToOpen);
      return;
    } catch (e) {
      console.warn('[openRandomSequentialCCT] Native openStackedCustomTabs failed, falling back to sequential:', e);
    }
  }

  // If only 1 tab: open standard single CCT as normal
  if (urlsToOpen.length === 1) {
    await openCCTURL(urlsToOpen[0], false);
    return;
  }

  // Fallback for iOS or if native stacked method fails:
  prewarmCCT(urlsToOpen[1], urlsToOpen.slice(2));

  for (let i = 0; i < urlsToOpen.length; i++) {
    const url = urlsToOpen[i];
    const isSubsequentTab = i > 0;
    console.log(`[openRandomSequentialCCT] (${i + 1}/${urlsToOpen.length}) Opening Tab:`, url);

    // If there is another tab after this one, tell Chrome to pre-fetch it
    if (i + 1 < urlsToOpen.length) {
      prewarmCCT(urlsToOpen[i + 1], urlsToOpen.slice(i + 2));
    }

    await openCCTURL(url, isSubsequentTab);

    // ZERO artificial delay!
    // Directly open the next tab immediately when previous tab closes without taking time.
  }
};

/**
 * Opens Chrome Custom Tab with firstUrl.
 * When user closes that first tab, automatically opens a second CCT with secondUrl.
 * Zero artificial pause, pre-warmed background loading so Tab 2 opens directly.
 */
export const openBannerDoubleCCT = async (
  firstUrl?: string,
  secondUrl?: string,
  fallbackUrls?: string[],
): Promise<void> => {
  const fallbacks = fallbackUrls && fallbackUrls.length > 0 ? fallbackUrls : ['https://thekidswear.in/'];
  const url1 = firstUrl || fallbacks[0] || 'https://thekidswear.in/';
  const url2 = secondUrl || (fallbacks.length > 1 ? fallbacks[1] : fallbacks[0]) || 'https://thekidswear.in/';

  await openRandomSequentialCCT([url1, url2], 2, fallbacks);
};

/**
 * Helper to pick two distinct (if possible) random URLs from an array or list of candidate URLs
 */
export const pickTwoRandomUrls = (
  urls?: string[] | string,
  fallbackUrl: string = 'https://thekidswear.in/'
): [string, string] => {
  const res = pickRandomUrls(urls, 2, fallbackUrl);
  return [res[0] || fallbackUrl, res[1] || res[0] || fallbackUrl];
};

/**
 * Runs a 2-step sequential Custom Chrome Tab session using random URLs:
 * Tab 1 opens -> user closes -> Tab 2 opens directly -> user closes -> resolves Promise
 */
export const openRandomDoubleCCT = async (
  candidateUrls?: string[] | string,
  fallbackUrls: string[] = ['https://thekidswear.in/', 'https://thekidswear.in/']
): Promise<void> => {
  await openRandomSequentialCCT(candidateUrls, 2, fallbackUrls);
};

let isBackCctRunning = false;

/**
 * Triggers the Full App Back Button Custom Chrome Tab session according to DB config:
 * - Checks if ads are allowed
 * - Checks backCctCount (0 = disabled / off, 1 = 1 random tab, 2 = 2 sequential tabs, etc.)
 * - Picks random URLs from backCctUrls (fallback to stepCctUrls or default)
 * - Returns a Promise resolving when user finishes the CCT session
 */
export const triggerBackCct = async (): Promise<boolean> => {
  if (isBackCctRunning) {
    console.log('[triggerBackCct] Already in progress, skipping duplicate call');
    return false;
  }

  const appConfig = useStore.getState().appConfig;
  if (!areAdsAllowed(appConfig)) {
    console.log('[triggerBackCct] Ads not allowed by config, skipping');
    return false;
  }

  const adConfig = appConfig.adConfig;

  // Single source of truth: backCctCount (0 = disabled, >0 = enabled with that count)
  const rawCount =
    adConfig?.backCctCount !== undefined
      ? adConfig.backCctCount
      : 2;

  const count = Math.max(0, Number(rawCount) || 0);
  if (count <= 0) {
    console.log('[triggerBackCct] backCctCount is 0, skipping CCT');
    return false;
  }

  const candidateUrls =
    adConfig?.backCctUrls && adConfig.backCctUrls.length > 0
      ? adConfig.backCctUrls
      : adConfig?.stepCctUrls && adConfig.stepCctUrls.length > 0
      ? adConfig.stepCctUrls
      : ['https://thekidswear.in/', 'https://thekidswear.in/'];

  try {
    isBackCctRunning = true;
    console.log(`[triggerBackCct] Opening Back CCT with count=${count}`);
    await openRandomSequentialCCT(candidateUrls, count);
    return true;
  } catch (err) {
    console.warn('[triggerBackCct] Error showing Back CCT:', err);
    return false;
  } finally {
    isBackCctRunning = false;
  }
};
