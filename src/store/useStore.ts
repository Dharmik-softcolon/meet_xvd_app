import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDeviceIdSync } from '../utils/deviceId';
import type { BrowserTab, DownloadedVideo } from '../types/video';
import { getDownloads } from '../services/downloadService';
import { checkIsDefaultLauncher } from '../utils/launcherManager';

const ONBOARDING_KEY = '@xvd_onboarding_complete';
const COUNTRY_KEY = '@xvd_selected_country';
const LANGUAGE_KEY = '@xvd_selected_language';

export interface HistoryItem {
  id: string;
  type: string;
  query: string;
  result: string;
  timestamp: number;
}

export interface AdConfigModel {
    adsShow: boolean;
    isLauncherShow: boolean;
    showStepBannerAd?: boolean;
    ShowStepBannerAd?: boolean;

    // Onboarding Step Visibility Toggles
    isCountryShow?: boolean;
    isLanguageShow?: boolean;
    isAgeShow?: boolean;
    isGenderShow?: boolean;
    isWatchCategoryShow?: boolean;
    isCategoryShow?: boolean;
    isInterestsShow?: boolean;
    isProfileNameShow?: boolean;
    isAgeRangeShow?: boolean;
    isMediaInterestsShow?: boolean;
    isDownloadGoalShow?: boolean;
    isPreferredSearchShow?: boolean;
    isDefaultQualityShow?: boolean;
    isStreamingFavouritesShow?: boolean;
    isFavouriteWebsitesShow?: boolean;

    // Bottom Navigation Tabs Visibility (Home is always shown)
    isSearchTabShow?: boolean;
    isSearchShow?: boolean;
    isDownloadTabShow?: boolean;
    isDownloadShow?: boolean;
    isPlayerTabShow?: boolean;
    isPlayerShow?: boolean;

    // Bottom Navigation 5 Tabs CCT (0 = none / disabled, 1 = 1 random tab, 2 = 2 tabs, etc.)
    homeCctCount?: number;
    homeCctUrls?: string[];
    homeCctUrl?: string;

    searchCctCount?: number;
    searchCctUrls?: string[];
    searchCctUrl?: string;

    downloadCctCount?: number;
    downloadCctUrls?: string[];
    downloadCctUrl?: string;

    playerCctCount?: number;
    playerCctUrls?: string[];
    playerCctUrl?: string;

    cctUrl?: string;

    // Home Screen Banner Configuration
    isHomeBannerShow?: boolean;
    homeBannerShow?: boolean;

    // Player Screen Banner Configuration
    isPlayerBannerShow?: boolean;
    playerBannerShow?: boolean;

    // Download Screen Banner Configuration
    isDownloadBannerShow?: boolean;
    downloadBannerShow?: boolean;

    // Screen-Specific Custom Banner CCT URLs
    homeBannerCctUrls?: string[];
    playerBannerCctUrls?: string[];
    downloadBannerCctUrls?: string[];
    stepBannerCctUrls?: string[];

    // Onboarding Step CCT settings (0 = disabled, 1 = 1 random tab, 2 = 2 tabs, etc.)
    stepCctCount?: number;
    stepBannerCctCount?: number;
    stepCctUrls?: string[];

    // Full App Back Button CCT settings (0 = disabled, 1 = 1 random tab, 2 = 2 tabs, etc.)
    backCctCount?: number;
    backCctUrls?: string[];

    // Banner Custom UI options (Multiple image URLs for random banner image on every screen)
    bannerImageUrl?: string;
    bannerImageUrls?: string[];
    bannerTitle?: string;
    bannerSubtitle?: string;
    bannerButtonText?: string;

    // Example Download Section (Dynamic DB Configuration)
    isExampleDownloadShow?: boolean;
    exampleImage1?: string;
    exampleImage2?: string;
    exampleImage3?: string;
    exampleThumbnails?: string[];
    exampleVideos?: Array<{
        id: string;
        title: string;
        duration: string;
        platform: string;
        thumbnail: string;
        url: string;
    }>;
}

export interface AppConfigModel {
  source: string;
  isFromAd: boolean;
  adsShow?: boolean;
  adUrl?: string | null;
  adConfig?: AdConfigModel;
}

export const areAdsAllowed = (appConfig?: AppConfigModel | null): boolean => {
  if (!appConfig) return false;
  if (appConfig.adsShow === false) return false;
  if (appConfig.adConfig?.adsShow === false) return false;
  return appConfig.adsShow === true || appConfig.adConfig?.adsShow === true;
};

interface AppState {
  deviceId: string;
  appConfig: AppConfigModel;
  appLoading: boolean;
  setAppConfigModel: (config: AppConfigModel) => void;
  setAppLoading: (loading: boolean) => void;
  setBannerState: (screen: 'home' | 'player' | 'download', isEnabled: boolean) => void;
  setBannerAdUnitId: (screen: 'home' | 'player' | 'download', adUnitId: string) => void;

  rewardClaimed: boolean;
  lastClaimDate: string | null;
  markRewardClaimed: () => void;
  isRewardAvailableToday: () => boolean;

  // Onboarding
  hasCompletedOnboarding: boolean;
  isLauncherCompleted: boolean;
  selectedCountry: string | null;
  selectedLanguage: string | null;
  setLauncherCompleted: (completed: boolean) => void;
  setOnboardingComplete: (country: string | null, language: string | null) => void;
  loadOnboardingState: () => Promise<void>;

  user: any;
  setUser: (user: any) => void;

  isDarkMode: boolean;
  toggleTheme: () => void;

  downloads: DownloadedVideo[];
  setDownloads: (downloads: DownloadedVideo[]) => void;
  addDownload: (video: DownloadedVideo) => void;
  removeDownload: (id: string) => void;
  loadDownloads: () => Promise<void>;

  browserTabs: BrowserTab[];
  activeTabId: string;
  addBrowserTab: (url?: string) => string;
  closeBrowserTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateBrowserTab: (id: string, updates: Partial<BrowserTab>) => void;

  showExampleCarousel: boolean;
  setShowExampleCarousel: (show: boolean) => void;

  isDownloading: boolean;
  downloadProgress: number;
  setDownloading: (downloading: boolean, progress?: number) => void;
}

const createDefaultTab = (): BrowserTab => ({
  id: Date.now().toString(),
  url: 'https://www.google.com',
  title: 'Google',
});

export const useStore = create<AppState>()((set, get) => ({
  deviceId: getDeviceIdSync(),

  appConfig: {
    source: 'unknown',
    isFromAd: false,
    adsShow: false,
  },
  appLoading: true,
  setAppConfigModel: config => set({ appConfig: config, appLoading: false }),
  setAppLoading: loading => set({ appLoading: loading }),
  setBannerState: (screen, isEnabled) => {
    set(state => {
      const currentAdConfig = (state.appConfig.adConfig || {}) as AdConfigModel;
      const updatedAdConfig: AdConfigModel = { ...currentAdConfig };
      if (screen === 'home') {
        updatedAdConfig.isHomeBannerShow = isEnabled;
        updatedAdConfig.homeBannerShow = isEnabled;
      } else if (screen === 'player') {
        updatedAdConfig.isPlayerBannerShow = isEnabled;
        updatedAdConfig.playerBannerShow = isEnabled;
      } else if (screen === 'download') {
        updatedAdConfig.isDownloadBannerShow = isEnabled;
        updatedAdConfig.downloadBannerShow = isEnabled;
      }
      return {
        appConfig: {
          ...state.appConfig,
          adConfig: updatedAdConfig,
        },
      };
    });
  },
  setBannerAdUnitId: (_screen, _adUnitId) => {
    // No-op: Google Ads unit IDs removed
  },

  rewardClaimed: false,
  lastClaimDate: null,
  markRewardClaimed: () =>
    set({
      rewardClaimed: true,
      lastClaimDate: new Date().toDateString(),
    }),
  isRewardAvailableToday: () => {
    const { lastClaimDate } = get();
    if (lastClaimDate === null) return true;
    return lastClaimDate !== new Date().toDateString();
  },

  // Onboarding
  hasCompletedOnboarding: false,
  isLauncherCompleted: false,
  selectedCountry: null,
  selectedLanguage: null,
  setLauncherCompleted: (completed: boolean) => {
    set({ isLauncherCompleted: completed });
    AsyncStorage.setItem('@xvd_launcher_completed', completed ? 'true' : 'false').catch(err =>
      console.warn('[Store] Failed to persist launcher state:', err),
    );
  },
  setOnboardingComplete: (country, language) => {
    set({
      hasCompletedOnboarding: true,
      selectedCountry: country,
      selectedLanguage: language,
    });
    Promise.all([
      AsyncStorage.setItem(COUNTRY_KEY, country ?? ''),
      AsyncStorage.setItem(LANGUAGE_KEY, language ?? ''),
      AsyncStorage.setItem('@xvd_onboarding_completed', 'true'),
    ]).catch(err =>
      console.warn('[Store] Failed to persist onboarding state:', err),
    );
  },
  loadOnboardingState: async () => {
    try {
      const [country, language, onboardingDone, isDefault] = await Promise.all([
        AsyncStorage.getItem(COUNTRY_KEY),
        AsyncStorage.getItem(LANGUAGE_KEY),
        AsyncStorage.getItem('@xvd_onboarding_completed'),
        checkIsDefaultLauncher(),
      ]);
      set({
        hasCompletedOnboarding: onboardingDone === 'true',
        isLauncherCompleted: isDefault,
        selectedCountry: country || null,
        selectedLanguage: language || null,
      });
    } catch (err) {
      console.warn('[Store] Failed to load onboarding state:', err);
    }
  },

  user: null,
  setUser: user => set({ user }),

  isDarkMode: false,
  toggleTheme: () => set(state => ({ isDarkMode: !state.isDarkMode })),

  downloads: [],
  setDownloads: downloads => set({ downloads }),
  addDownload: video =>
    set(state => ({ downloads: [video, ...state.downloads] })),
  removeDownload: id =>
    set(state => ({
      downloads: state.downloads.filter(d => d.id !== id),
    })),
  loadDownloads: async () => {
    const downloads = await getDownloads();
    set({ downloads });
  },

  browserTabs: [createDefaultTab()],
  activeTabId: '',
  addBrowserTab: (url = 'https://www.google.com') => {
    const tab: BrowserTab = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 5),
      url,
      title: 'New Tab',
    };
    set(state => ({
      browserTabs: [...state.browserTabs, tab],
      activeTabId: tab.id,
    }));
    return tab.id;
  },
  closeBrowserTab: id => {
    set(state => {
      const filtered = state.browserTabs.filter(t => t.id !== id);
      const tabs = filtered.length > 0 ? filtered : [createDefaultTab()];
      const activeTabId =
        state.activeTabId === id ? tabs[tabs.length - 1].id : state.activeTabId;
      return { browserTabs: tabs, activeTabId };
    });
  },
  setActiveTab: id => set({ activeTabId: id }),
  updateBrowserTab: (id, updates) =>
    set(state => ({
      browserTabs: state.browserTabs.map(t =>
        t.id === id ? { ...t, ...updates } : t,
      ),
    })),

  showExampleCarousel: true,
  setShowExampleCarousel: show => set({ showExampleCarousel: show }),

  isDownloading: false,
  downloadProgress: 0,
  setDownloading: (downloading, progress = 0) =>
    set({ isDownloading: downloading, downloadProgress: progress }),
}));

// Initialize activeTabId
const initialTab = createDefaultTab();
useStore.setState({
  browserTabs: [initialTab],
  activeTabId: initialTab.id,
});
