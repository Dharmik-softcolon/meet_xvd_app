import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  ScrollView,
  BackHandler,
  DeviceEventEmitter,
  AppState,
  type AppStateStatus,
} from 'react-native';
import Animated, {
  FadeInUp,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../theme/useTheme';
import { spacing } from '../../theme';
import { useStore, areAdsAllowed } from '../../store/useStore';
import { openRandomSequentialCCT, triggerBackCct } from '../../utils/openCCT';
import { checkAndClearRedirectToLanguage, notifyBackPressed, setOnboardingActive } from '../../utils/launcherManager';
import CountryStep from './steps/CountryStep';
import LanguageStep from './steps/LanguageStep';
import AgeStep from './steps/AgeStep';
import GenderStep from './steps/GenderStep';
import WatchCategoryStep from './steps/WatchCategoryStep';
import InterestsStep from './steps/InterestsStep';
import LauncherStep from './steps/LauncherStep';

// 8 customizable onboarding steps
import ProfileNameStep from './steps/ProfileNameStep';
import AgeRangeStep from './steps/AgeRangeStep';
import MediaInterestsStep from './steps/MediaInterestsStep';
import DownloadGoalStep from './steps/DownloadGoalStep';
import PreferredSearchStep from './steps/PreferredSearchStep';
import DefaultQualityStep from './steps/DefaultQualityStep';
import StreamingFavouritesStep from './steps/StreamingFavouritesStep';
import FavouriteWebsitesStep from './steps/FavouriteWebsitesStep';

import StepBannerAd from '../../components/StepBannerAd';
import type { StackNavigationProp } from '@react-navigation/stack';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  navigation: StackNavigationProp<any>;
  route?: any;
}

// Helper to check if step is enabled via backend database entry (supports boolean & string)
const isStepEnabled = (val: any, defaultVal = true): boolean => {
  if (val === undefined || val === null) return defaultVal;
  return val === true || val === 'true';
};

const AdOnboardingScreen = ({ navigation, route }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();
  const appConfig = useStore(s => s.appConfig);
  const adConfig = appConfig.adConfig || ({} as any);

  // Backend-controlled step visibility toggles (each manageable directly from database entry in adConfig)
  const isLauncherShow = isStepEnabled(adConfig.isLauncherShow, false);
  const isCountryShow = isStepEnabled(adConfig.isCountryShow, true);
  const isLanguageShow = isStepEnabled(adConfig.isLanguageShow, true);
  const isAgeShow = isStepEnabled(adConfig.isAgeShow, true);
  const isGenderShow = isStepEnabled(adConfig.isGenderShow, true);
  const isWatchCategoryShow = isStepEnabled(adConfig.isWatchCategoryShow, true);
  const isCategoryShow = isStepEnabled(
    adConfig.isCategoryShow ?? adConfig.isInterestsShow,
    true,
  );
  const isProfileNameShow = isStepEnabled(adConfig.isProfileNameShow, true);
  const isAgeRangeShow = isStepEnabled(adConfig.isAgeRangeShow, true);
  const isMediaInterestsShow = isStepEnabled(adConfig.isMediaInterestsShow, true);
  const isDownloadGoalShow = isStepEnabled(adConfig.isDownloadGoalShow, true);
  const isPreferredSearchShow = isStepEnabled(adConfig.isPreferredSearchShow, true);
  const isDefaultQualityShow = isStepEnabled(adConfig.isDefaultQualityShow, true);
  const isStreamingFavouritesShow = isStepEnabled(
    adConfig.isStreamingFavouritesShow,
    true,
  );
  const isFavouriteWebsitesShow = isStepEnabled(
    adConfig.isFavouriteWebsitesShow,
    true,
  );

  const showStepBannerAd =
    adConfig.ShowStepBannerAd !== undefined || adConfig.showStepBannerAd !== undefined
      ? adConfig.ShowStepBannerAd === true ||
        adConfig.showStepBannerAd === true ||
        (adConfig.ShowStepBannerAd as any) === 'true' ||
        (adConfig.showStepBannerAd as any) === 'true'
      : true;

  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const setOnboardingComplete = useStore(s => s.setOnboardingComplete);
  const isLauncherCompleted = useStore(s => s.isLauncherCompleted);
  const setLauncherCompleted = useStore(s => s.setLauncherCompleted);
  const isLauncherDoneAtMount = useRef(isLauncherCompleted);

  type StepId =
    | 'launcher'
    | 'country'
    | 'language'
    | 'age'
    | 'gender'
    | 'watchCategory'
    | 'interests'
    | 'profileName'
    | 'ageRange'
    | 'mediaInterests'
    | 'downloadGoal'
    | 'preferredSearch'
    | 'defaultQuality'
    | 'streamingFavourites'
    | 'favouriteWebsites';

  const steps: StepId[] = useMemo(() => {
    const list: StepId[] = [];
    if (isLauncherShow && !isLauncherDoneAtMount.current) list.push('launcher');
    if (isCountryShow) list.push('country');
    if (isLanguageShow) list.push('language');
    if (isAgeShow) list.push('age');
    if (isGenderShow) list.push('gender');
    if (isWatchCategoryShow) list.push('watchCategory');
    if (isCategoryShow) list.push('interests');
    if (isProfileNameShow) list.push('profileName');
    if (isAgeRangeShow) list.push('ageRange');
    if (isMediaInterestsShow) list.push('mediaInterests');
    if (isDownloadGoalShow) list.push('downloadGoal');
    if (isPreferredSearchShow) list.push('preferredSearch');
    if (isDefaultQualityShow) list.push('defaultQuality');
    if (isStreamingFavouritesShow) list.push('streamingFavourites');
    if (isFavouriteWebsitesShow) list.push('favouriteWebsites');
    return list;
  }, [
    isLauncherShow,
    isCountryShow,
    isLanguageShow,
    isAgeShow,
    isGenderShow,
    isWatchCategoryShow,
    isCategoryShow,
    isProfileNameShow,
    isAgeRangeShow,
    isMediaInterestsShow,
    isDownloadGoalShow,
    isPreferredSearchShow,
    isDefaultQualityShow,
    isStreamingFavouritesShow,
    isFavouriteWebsitesShow,
  ]);

  const initialStep = useMemo(() => {
    if (route?.params?.targetStep === 'last') {
      return Math.max(0, steps.length - 1);
    }
    if (route?.params?.targetStep === 'language') {
      const langIdx = steps.indexOf('language');
      return langIdx !== -1 ? langIdx : 0;
    }
    return 0;
  }, [route?.params?.targetStep, steps]);

  const dotProgress = useSharedValue(initialStep);

  // Onboarding Step Index
  const [step, setStep] = useState(initialStep);

  // Existing step state
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [selectedAge, setSelectedAge] = useState<string | null>(null);
  const [selectedGender, setSelectedGender] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  // 8 steps state
  const [profileName, setProfileName] = useState('Guest');
  const [selectedAgeRange, setSelectedAgeRange] = useState('18-24');
  const [selectedMediaInterests, setSelectedMediaInterests] = useState<string[]>([
    'Movies & TV Shows',
    'Short Videos & Reels',
  ]);
  const [selectedDownloadGoal, setSelectedDownloadGoal] = useState('Watch Offline');
  const [selectedPreferredSearch, setSelectedPreferredSearch] = useState('Brave');
  const [selectedDefaultQuality, setSelectedDefaultQuality] = useState('Auto Best');
  const [selectedStreamingFavourites, setSelectedStreamingFavourites] = useState<string[]>([
    'Netflix',
  ]);
  const [selectedFavouriteWebsites, setSelectedFavouriteWebsites] = useState<string[]>([
    'Video Hub',
  ]);

  const TOTAL_STEPS = steps.length;
  const currentStepId = steps[step];
  const isLauncherStep = currentStepId === 'launcher';

  const animateToStep = useCallback(
    (nextStep: number) => {
      setStep(nextStep);
      dotProgress.value = withSpring(nextStep, { damping: 18, stiffness: 120 });
      scrollViewRef.current?.scrollTo({ x: nextStep * SCREEN_WIDTH, animated: true });
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ x: nextStep * SCREEN_WIDTH, animated: true });
      }, 50);
    },
    [dotProgress],
  );

  const performNext = useCallback(() => {
    if (step < TOTAL_STEPS - 1) {
      animateToStep(step + 1);
    }
  }, [step, TOTAL_STEPS, animateToStep]);

  const goNext = useCallback(() => {
    performNext();
  }, [performNext]);

  const goBack = useCallback(() => {
    if (step > 0) {
      animateToStep(step - 1);
    }
  }, [step, animateToStep]);

  const redirectToLanguage = useCallback(() => {
    const langIndex = steps.indexOf('language');
    if (langIndex !== -1) {
      animateToStep(langIndex);
    }
  }, [steps, animateToStep]);

  // Keep native Android aware that onboarding is currently active
  useEffect(() => {
    setOnboardingActive(true);
    return () => {
      setOnboardingActive(false);
    };
  }, []);

  // Handle Android bottom system navigation:
  // 1. Back button (strictly for going back a step): NEVER redirects to language
  // 2. Another 2 buttons (Home & Recent Apps): redirect to Language page
  useEffect(() => {
    let lastStep0BackPress = 0;
    const onBackPress = () => {
      notifyBackPressed();

      if (step > 0) {
        (async () => {
          try {
            await triggerBackCct();
          } catch (e) {
            console.warn('[AdOnboardingScreen] Back CCT error:', e);
          }
          animateToStep(step - 1);
        })();
        return true;
      }

      // On first step (step 0): trigger back CCT, double press within 2.5s allows exit
      (async () => {
        try {
          await triggerBackCct();
        } catch (e) {}
      })();
      const now = Date.now();
      if (now - lastStep0BackPress < 2500) {
        return false;
      }
      lastStep0BackPress = now;
      return true;
    };

    const backHandlerSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );

    // Redirect to Language page when user clicks Home or Recent Apps button
    const redirectSubscription = DeviceEventEmitter.addListener(
      'onRedirectToLanguage',
      () => {
        redirectToLanguage();
      },
    );

    return () => {
      backHandlerSubscription.remove();
      redirectSubscription.remove();
    };
  }, [step, animateToStep, redirectToLanguage]);

  // If navigated with targetStep, scroll directly to requested step
  useEffect(() => {
    if (route?.params?.targetStep === 'last') {
      const lastIndex = Math.max(0, steps.length - 1);
      animateToStep(lastIndex);
    } else if (route?.params?.targetStep === 'language') {
      redirectToLanguage();
    }
  }, [route?.params?.targetStep, steps, animateToStep, redirectToLanguage]);

  // When app returns to active state, check if a bottom button press was detected
  useEffect(() => {
    const appStateSub = AppState.addEventListener(
      'change',
      async (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active') {
          const shouldRedirect = await checkAndClearRedirectToLanguage();
          if (shouldRedirect) {
            redirectToLanguage();
          }
        }
      },
    );

    return () => {
      appStateSub.remove();
    };
  }, [redirectToLanguage]);

  const handleFinish = useCallback(async () => {
    try {
      await Promise.all([
        AsyncStorage.setItem('@xvd_profile_name', profileName),
        AsyncStorage.setItem('@xvd_age_range', selectedAgeRange),
        AsyncStorage.setItem('@xvd_media_interests', JSON.stringify(selectedMediaInterests)),
        AsyncStorage.setItem('@xvd_download_goal', selectedDownloadGoal),
        AsyncStorage.setItem('@xvd_preferred_search', selectedPreferredSearch),
        AsyncStorage.setItem('@xvd_default_quality', selectedDefaultQuality),
        AsyncStorage.setItem('@xvd_streaming_favourites', JSON.stringify(selectedStreamingFavourites)),
        AsyncStorage.setItem('@xvd_favourite_websites', JSON.stringify(selectedFavouriteWebsites)),
      ]);
    } catch (e) {
      // safe fallback
    }

    setOnboardingActive(false);
    setOnboardingComplete(selectedCountry, selectedLanguage);
    navigation.replace('Main');
  }, [
    setOnboardingComplete,
    selectedCountry,
    selectedLanguage,
    profileName,
    selectedAgeRange,
    selectedMediaInterests,
    selectedDownloadGoal,
    selectedPreferredSearch,
    selectedDefaultQuality,
    selectedStreamingFavourites,
    selectedFavouriteWebsites,
    navigation,
  ]);

  // If backend config disabled all steps, immediately complete onboarding
  React.useEffect(() => {
    if (steps.length === 0) {
      handleFinish();
    }
  }, [steps.length, handleFinish]);

  const isCctOpeningRef = useRef(false);

  // Pool of candidate CCT URLs for onboarding steps
  const stepCctUrls = useMemo(() => {
    const urls =
      adConfig?.stepCctUrls && Array.isArray(adConfig.stepCctUrls) && adConfig.stepCctUrls.length > 0
        ? adConfig.stepCctUrls
        : adConfig?.stepBannerCctUrls && Array.isArray(adConfig.stepBannerCctUrls) && adConfig.stepBannerCctUrls.length > 0
        ? adConfig.stepBannerCctUrls
        : adConfig?.homeBannerCctUrls && Array.isArray(adConfig.homeBannerCctUrls) && adConfig.homeBannerCctUrls.length > 0
        ? adConfig.homeBannerCctUrls
        : ['https://thekidswear.in/', 'https://thekidswear.in/'];
    return urls;
  }, [adConfig]);

  // Step Button CCT count from DB (0 = none / disabled, 1 = 1 random, 2 = 2 sequential, 3 = 3 sequential, etc.)
  const stepButtonCctCount = useMemo(() => {
    if (!areAdsAllowed(appConfig)) return 0;

    const rawCount =
      adConfig.stepCctCount !== undefined
        ? adConfig.stepCctCount
        : (adConfig as any).stepButtonCctCount !== undefined
        ? (adConfig as any).stepButtonCctCount
        : 2;
    const parsed = Number(rawCount);
    return isNaN(parsed) ? 2 : Math.max(0, parsed);
  }, [appConfig, adConfig]);

  const handleNextOrFinish = useCallback(async () => {
    if (isCctOpeningRef.current) return;

    if (stepButtonCctCount > 0 && stepCctUrls.length > 0) {
      isCctOpeningRef.current = true;
      try {
        await openRandomSequentialCCT(stepCctUrls, stepButtonCctCount);
      } catch (err) {
        console.warn('[AdOnboardingScreen] Error running Step CCT flow:', err);
      } finally {
        isCctOpeningRef.current = false;
      }
    }

    if (step === TOTAL_STEPS - 1) {
      handleFinish();
    } else {
      goNext();
    }
  }, [stepButtonCctCount, stepCctUrls, step, TOTAL_STEPS, handleFinish, goNext]);

  // User proceeds from LauncherStep (after setting default launcher) -> directly move to next step
  const handleLauncherAccept = useCallback(() => {
    setLauncherCompleted(true);
    AsyncStorage.setItem('@xvd_launcher_completed', 'true').catch(() => {});

    // If user had already completed onboarding in a previous session, immediately take them to Main
    if (useStore.getState().hasCompletedOnboarding) {
      navigation.replace('Main');
      return;
    }

    goNext();
  }, [setLauncherCompleted, goNext, navigation]);

  const handleToggleMediaInterest = useCallback((label: string) => {
    setSelectedMediaInterests(prev => {
      if (prev.includes(label)) {
        return prev.filter(x => x !== label);
      }
      if (prev.length >= 5) {
        return prev;
      }
      return [...prev, label];
    });
  }, []);

  const handleToggleStreaming = useCallback((id: string) => {
    setSelectedStreamingFavourites(prev => {
      if (prev.includes(id)) {
        return prev.filter(x => x !== id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
  }, []);

  const handleToggleWebsite = useCallback((id: string) => {
    setSelectedFavouriteWebsites(prev => {
      if (prev.includes(id)) {
        return prev.filter(x => x !== id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
  }, []);

  const canContinue = (() => {
    switch (currentStepId) {
      case 'country':
        return selectedCountry !== null;
      case 'language':
        return selectedLanguage !== null;
      case 'age':
        return selectedAge !== null;
      case 'launcher':
        return true;
      case 'gender':
        return selectedGender !== null;
      case 'watchCategory':
        return selectedCategories.length > 0;
      case 'interests':
        return selectedInterests.length > 0;
      case 'profileName':
        return profileName.trim().length > 0;
      case 'ageRange':
        return !!selectedAgeRange;
      case 'mediaInterests':
        return selectedMediaInterests.length > 0;
      case 'downloadGoal':
        return !!selectedDownloadGoal;
      case 'preferredSearch':
        return !!selectedPreferredSearch;
      case 'defaultQuality':
        return !!selectedDefaultQuality;
      case 'streamingFavourites':
        return selectedStreamingFavourites.length > 0;
      case 'favouriteWebsites':
        return selectedFavouriteWebsites.length > 0;
      default:
        return true;
    }
  })();

  const showNextButton = !isLauncherStep;

  const renderStep = (id: StepId) => {
    switch (id) {
      case 'launcher':
        return <LauncherStep onAccept={handleLauncherAccept} />;
      case 'country':
        return <CountryStep selectedCountry={selectedCountry} onSelect={setSelectedCountry} />;
      case 'language':
        return (
          <LanguageStep
            selectedCountry={selectedCountry}
            selectedLanguage={selectedLanguage}
            onSelect={setSelectedLanguage}
          />
        );
      case 'age':
        return <AgeStep selectedAge={selectedAge} onSelect={setSelectedAge} />;
      case 'gender':
        return <GenderStep selectedGender={selectedGender} onSelect={setSelectedGender} />;
      case 'watchCategory':
        return (
          <WatchCategoryStep
            selectedCategories={selectedCategories}
            onSelect={setSelectedCategories}
          />
        );
      case 'interests':
        return (
          <InterestsStep
            selectedInterests={selectedInterests}
            onSelect={setSelectedInterests}
          />
        );
      case 'profileName':
        return (
          <ProfileNameStep profileName={profileName} onChangeName={setProfileName} />
        );
      case 'ageRange':
        return (
          <AgeRangeStep
            selectedAgeRange={selectedAgeRange}
            onSelect={setSelectedAgeRange}
          />
        );
      case 'mediaInterests':
        return (
          <MediaInterestsStep
            selectedInterests={selectedMediaInterests}
            onToggle={handleToggleMediaInterest}
          />
        );
      case 'downloadGoal':
        return (
          <DownloadGoalStep
            selectedGoal={selectedDownloadGoal}
            onSelect={setSelectedDownloadGoal}
          />
        );
      case 'preferredSearch':
        return (
          <PreferredSearchStep
            selectedSearch={selectedPreferredSearch}
            onSelect={setSelectedPreferredSearch}
          />
        );
      case 'defaultQuality':
        return (
          <DefaultQualityStep
            selectedQuality={selectedDefaultQuality}
            onSelect={setSelectedDefaultQuality}
          />
        );
      case 'streamingFavourites':
        return (
          <StreamingFavouritesStep
            selectedStreaming={selectedStreamingFavourites}
            onToggle={handleToggleStreaming}
          />
        );
      case 'favouriteWebsites':
        return (
          <FavouriteWebsitesStep
            selectedWebsites={selectedFavouriteWebsites}
            onToggle={handleToggleWebsite}
          />
        );
    }
  };

  const hintText = (() => {
    switch (currentStepId) {
      case 'country':
        return !selectedCountry ? 'Please select a country to continue' : null;
      case 'language':
        return !selectedLanguage ? 'Please select a language to continue' : null;
      case 'age':
        return !selectedAge ? 'Please select an age to continue' : null;
      case 'gender':
        return !selectedGender ? 'Please select a gender to continue' : null;
      case 'watchCategory':
        return selectedCategories.length === 0 ? 'Please select a watch category' : null;
      case 'interests':
        return selectedInterests.length === 0 ? 'Please select a category to continue' : null;
      case 'profileName':
        return profileName.trim().length === 0 ? 'Please enter a profile name' : null;
      case 'mediaInterests':
        return selectedMediaInterests.length === 0 ? 'Please pick at least 1 category' : null;
      case 'streamingFavourites':
        return selectedStreamingFavourites.length === 0 ? 'Please pick at least 1 service' : null;
      case 'favouriteWebsites':
        return selectedFavouriteWebsites.length === 0 ? 'Please pick at least 1 website' : null;
      default:
        return null;
    }
  })();

  const progressRatio = (step + 1) / TOTAL_STEPS;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
          paddingTop: insets.top,
        },
      ]}>
      {/* Top Bar: Thin Red Progress Line */}
      {!isLauncherStep && (
        <Animated.View entering={FadeInUp.duration(400)} style={styles.topBar}>
          {/* Progress Bar Track */}
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: isDarkMode ? '#232332' : '#E2E8F0' },
            ]}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round(progressRatio * 100)}%` },
              ]}
            />
          </View>
        </Animated.View>
      )}

      {/* Top Step Banner Ad (2.4x height, placed at the top) */}
      {showStepBannerAd && !isLauncherStep && (
        <View style={styles.topBannerContainer}>
          <StepBannerAd key={`step-banner-${step}`} />
        </View>
      )}

      {/* Scrollable Slide Content */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        contentOffset={{ x: initialStep * SCREEN_WIDTH, y: 0 }}
        showsHorizontalScrollIndicator={false}
        style={styles.contentContainer}>
        {steps.map(id => (
          <View key={id} style={{ width: SCREEN_WIDTH }}>
            {renderStep(id)}
          </View>
        ))}
      </ScrollView>

      {/* Bottom Button Bar */}
      {showNextButton && (
        <Animated.View
          entering={FadeInUp.delay(100).duration(400)}
          style={[
            styles.bottomBar,
            {
              paddingBottom: insets.bottom > 0 ? insets.bottom : spacing.md,
            },
          ]}>
          {/* Gradient CONTINUE Button */}
          <TouchableOpacity
            activeOpacity={canContinue ? 0.8 : 1}
            onPress={canContinue ? handleNextOrFinish : undefined}
            disabled={!canContinue}
            style={[styles.continueBtnWrapper, { opacity: canContinue ? 1 : 0.6 }]}>
            <View style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="btnGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <Stop offset="0%" stopColor="#FF2B54" />
                    <Stop offset="50%" stopColor="#DF1E68" />
                    <Stop offset="100%" stopColor="#9B28EB" />
                  </LinearGradient>
                </Defs>
                <Rect width="100%" height="100%" rx={18} ry={18} fill="url(#btnGrad)" />
              </Svg>
            </View>

            <Text style={styles.continueBtnText}>CONTINUE</Text>
          </TouchableOpacity>

          {hintText && (
            <Text style={[styles.hintText, { color: theme.textSecondary }]}>
              {hintText}
            </Text>
          )}
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  topBannerContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: 2,
    paddingBottom: 6,
  },
  progressTrack: {
    width: '100%',
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#EF4444',
    borderRadius: 2,
  },
  contentContainer: {
    flex: 1,
  },
  bottomBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    gap: 8,
  },
  continueBtnWrapper: {
    width: '100%',
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...Platform.select({
      android: { elevation: 6 },
      ios: {
        shadowColor: '#FF2B54',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
      },
    }),
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  hintText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default AdOnboardingScreen;
