import { NativeModules, Platform, Linking } from 'react-native';

const { LauncherModule } = NativeModules;

/**
 * Checks whether this app is currently the default Android home launcher.
 */
export const checkIsDefaultLauncher = async (): Promise<boolean> => {
  if (Platform.OS !== 'android' || !LauncherModule?.isDefaultLauncher) {
    return false;
  }
  try {
    return await LauncherModule.isDefaultLauncher();
  } catch (err) {
    console.warn('[LauncherManager] checkIsDefaultLauncher error:', err);
    return false;
  }
};

/**
 * Requests default launcher role via Android RoleManager (API 29+).
 * This opens the native bottom-sheet prompt:
 * "Set [App] as your default home app?" with "Cancel" and "Set as default".
 *
 * Returns:
 * - true: User selected "Set as default" (or app is already default)
 * - false: User clicked "Cancel" or dismissed the prompt
 */
export const requestDefaultLauncher = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return false;
  }

  if (LauncherModule?.requestDefaultLauncher) {
    try {
      const result = await LauncherModule.requestDefaultLauncher();
      return !!result;
    } catch (err) {
      console.warn('[LauncherManager] requestDefaultLauncher error:', err);
    }
  }

  // Fallback for older environments or when native module is unavailable
  try {
    await Linking.sendIntent('android.settings.HOME_SETTINGS');
  } catch (e) {
    console.warn('[LauncherManager] Failed to open Home Settings:', e);
  }
  return false;
};

/**
 * Fallback to open the full Android Default Home App settings page.
 */
export const openHomeSettings = async (): Promise<void> => {
  if (Platform.OS !== 'android') return;
  if (LauncherModule?.openHomeSettings) {
    try {
      await LauncherModule.openHomeSettings();
      return;
    } catch (err) {
      console.warn('[LauncherManager] openHomeSettings native error:', err);
    }
  }
  try {
    await Linking.sendIntent('android.settings.HOME_SETTINGS');
  } catch (e) {
    console.warn('[LauncherManager] Failed to send intent:', e);
  }
};

/**
 * Minimizes the app to the background without killing its activity,
 * keeping it alive in RAM and preserving its card in the Android Recents screen.
 */
export const minimizeApp = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return false;
  if (LauncherModule?.moveTaskToBack) {
    try {
      return await LauncherModule.moveTaskToBack();
    } catch (err) {
      console.warn('[LauncherManager] moveTaskToBack error:', err);
    }
  }
  return false;
};

/**
 * Checks and clears any pending redirect-to-language signal triggered by
 * the Android bottom navigation buttons (Home or Recent Apps).
 */
export const checkAndClearRedirectToLanguage = async (): Promise<boolean> => {
  if (Platform.OS !== 'android' || !LauncherModule?.checkAndClearRedirectToLanguage) {
    return false;
  }
  try {
    return await LauncherModule.checkAndClearRedirectToLanguage();
  } catch (err) {
    console.warn('[LauncherManager] checkAndClearRedirectToLanguage error:', err);
    return false;
  }
};

/**
 * Explicitly notifies native Android that user pressed the Back button
 * so that system lifecycle callbacks will NEVER mistake it for Home or Recent Apps.
 */
export const notifyBackPressed = (): void => {
  if (Platform.OS !== 'android' || !LauncherModule?.notifyBackPressed) {
    return;
  }
  try {
    LauncherModule.notifyBackPressed();
  } catch (err) {
    // ignore
  }
};

/**
 * Signals native Android whether the user is actively on the Onboarding flow.
 * Redirect to language on Home/Recent Apps is ONLY active when onboarding is true.
 */
export const setOnboardingActive = (active: boolean): void => {
  if (Platform.OS !== 'android' || !LauncherModule?.setOnboardingActive) {
    return;
  }
  try {
    LauncherModule.setOnboardingActive(active);
  } catch (err) {
    // ignore
  }
};
