import React, { useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus, StatusBar, View, DeviceEventEmitter, BackHandler } from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import RootNavigator from './src/navigation/RootNavigator';
import { useStore } from './src/store/useStore';
import ErrorBoundary from './src/components/ErrorBoundary';
import SplashScreen from './src/components/SplashScreen';
import { trackAppOpen, trackSessionEnd } from './src/api/analyticsService';
import { initDeviceId } from './src/utils/deviceId';
import { detectInstallSource } from './src/utils/installSource';
import { reportInstallSource, getCachedConfig } from './src/api/appConfigService';
import { checkAndClearRedirectToLanguage, notifyBackPressed } from './src/utils/launcherManager';
import { triggerBackCct } from './src/utils/openCCT';

export const navigationRef = createNavigationContainerRef<any>();

// Minimum splash duration for smooth UX (ms)
const MIN_SPLASH_DURATION = 3000;

function App() {
  const isDarkMode = useStore(state => state.isDarkMode);
  const setAppConfigModel = useStore(state => state.setAppConfigModel);
  const setAppLoading = useStore(state => state.setAppLoading);
  const loadOnboardingState = useStore(state => state.loadOnboardingState);
  const appState = useRef(AppState.currentState);
  const sessionStart = useRef(Date.now());

  // Splash screen state
  const [isAppReady, setIsAppReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const splashStartTime = Date.now();

    const initializeApp = async () => {
      try {
        // 1. Initialize persistent device ID
        await initDeviceId();

        // 2. Load onboarding state from AsyncStorage
        await loadOnboardingState();

        // 3. Detect install source (installer + referrer)
        const installSource = await detectInstallSource();

        // 4. Report to backend and get App config decision
        const appConfig = await reportInstallSource(
          installSource.installer,
          installSource.referrer,
        );

        // 5. Store CCT config
        setAppConfigModel(appConfig);

        console.log('[App] CCT Config:', JSON.stringify(appConfig));
      } catch (error) {
        console.warn('[App] Initialization failed — using safe defaults');
        // Safe default: adsShow = false
        setAppConfigModel({
          source: 'unknown',
          isFromAd: false,
          adsShow: false,
        });
      }

      // 6. Track app open (non-blocking)
      trackAppOpen();

      // Mark app as ready
      setIsAppReady(true);

      // If returning to app during onboarding right after launcher setup, bypass splash delay immediately
      const isLauncherReturning =
        useStore.getState().isLauncherCompleted &&
        !useStore.getState().hasCompletedOnboarding;
      const targetDuration = isLauncherReturning ? 0 : MIN_SPLASH_DURATION;

      // Calculate remaining splash time
      const elapsedTime = Date.now() - splashStartTime;
      const remainingTime = Math.max(0, targetDuration - elapsedTime);

      // Hide splash
      setTimeout(() => {
        setShowSplash(false);
      }, remainingTime);
    };

    initializeApp();
    sessionStart.current = Date.now();

    // Listen for app state changes
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        if (
          appState.current.match(/active/) &&
          nextAppState.match(/inactive|background/)
        ) {
          const durationSeconds = Math.round(
            (Date.now() - sessionStart.current) / 1000,
          );
          trackSessionEnd(durationSeconds);
        }

        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          sessionStart.current = Date.now();
          trackAppOpen();
          // Verify real-time launcher status if user changed system home app
          loadOnboardingState();
        }

        appState.current = nextAppState;
      },
    );

    // Global BackHandler for Android back button/gesture across the FULL APP
    let lastRootBackPress = 0;
    const backSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (!navigationRef.isReady()) {
          return false;
        }

        const rootState = navigationRef.getRootState();
        const topRoute = rootState?.routes?.[rootState.index ?? 0];
        const currentRoute = navigationRef.getCurrentRoute()?.name || topRoute?.name;

        // 1. If user is in the Main tab navigator (Main screen active):
        if (topRoute?.name === 'Main') {
          const tabState = (topRoute as any)?.state;
          const activeTabName =
            tabState?.routes?.[tabState.index ?? 0]?.name ||
            (currentRoute === 'Search' || currentRoute === 'Short' || currentRoute === 'Download' || currentRoute === 'Player'
              ? currentRoute
              : 'Home');

          // 1a. If on one of the other 4 tabs (Search, Short, Download, Player):
          // Always return user back to the Home tab
          if (['Search', 'Short', 'Download', 'Player'].includes(activeTabName)) {
            (async () => {
              try {
                await triggerBackCct();
              } catch (e) {
                console.warn('[App] Back CCT error:', e);
              }
              try {
                navigationRef.navigate('Main', { screen: 'Home' });
              } catch {
                navigationRef.navigate('Home');
              }
            })();
            return true;
          }

          // 1b. If on Home tab:
          // Immediately on first press, take user 1 step back to onboarding steps
          (async () => {
            try {
              await triggerBackCct();
            } catch (e) {
              console.warn('[App] Back CCT error:', e);
            }
            notifyBackPressed();
            navigationRef.navigate('Onboarding', { targetStep: 'last' });
          })();
          return true;
        }

        // 2. From pushed screens (Settings, AboutUs, FAQ, VideoPlayer, DownloadHistory):
        // Pop the stack and return cleanly to previous screen
        if (navigationRef.canGoBack()) {
          (async () => {
            try {
              await triggerBackCct();
            } catch (e) {
              console.warn('[App] Back CCT error:', e);
            }
            navigationRef.goBack();
          })();
          return true;
        }

        // 3. Fallback for Home/Main if topRoute is not ready:
        if (currentRoute === 'Home' || currentRoute === 'Main') {
          (async () => {
            try {
              await triggerBackCct();
            } catch (e) {
              console.warn('[App] Back CCT error:', e);
            }
            notifyBackPressed();
            navigationRef.navigate('Onboarding', { targetStep: 'last' });
          })();
          return true;
        }

        // 4. On root screen (e.g. Onboarding first step): double back within 2.5s allows exit
        (async () => {
          try {
            await triggerBackCct();
          } catch (e) {}
        })();
        const now = Date.now();
        if (now - lastRootBackPress < 2500) {
          return false;
        }
        lastRootBackPress = now;
        return true;
      },
    );

    return () => {
      subscription.remove();
      backSubscription.remove();
    };
  }, []);

  // Show splash screen
  if (showSplash) {
    return (
      <ErrorBoundary>
        <SplashScreen />
      </ErrorBoundary>
    );
  }

  // Show main app with smooth fade-in
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <Animated.View style={{ flex: 1 }} entering={FadeIn.duration(500)}>
          <NavigationContainer ref={navigationRef}>
            <StatusBar
              barStyle={isDarkMode ? 'light-content' : 'dark-content'}
              backgroundColor="transparent"
              translucent
            />
            <RootNavigator />
          </NavigationContainer>
        </Animated.View>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

export default App;