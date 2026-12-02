import apiClient from './client';
import { getDeviceId } from '../utils/deviceId';
import type { AdConfigModel } from '../store/useStore';

export interface AppConfigModel {
  showAds: boolean;
  adUrl: string | null;
  source: string;
  isFromAd: boolean;
  adsShow?: boolean;
  adsConfig?: {
    bannerId?: string;
    videoId?: string;
  } | null;
  adConfig?: AdConfigModel;
}

const DEFAULT_APP_CONFIG: AppConfigModel = {
  showAds: false,
  adUrl: null,
  source: 'unknown',
  isFromAd: false,
  adsShow: false,
  adsConfig: null,
  adConfig: {
    adsShow: false,
    isLauncherShow: false,
    ShowStepBannerAd: false,
    showStepBannerAd: false,

    // Onboarding Steps
    isCountryShow: true,
    isLanguageShow: true,
    isAgeShow: true,
    isGenderShow: true,
    isWatchCategoryShow: true,
    isCategoryShow: true,
    isProfileNameShow: true,
    isAgeRangeShow: true,
    isMediaInterestsShow: true,
    isDownloadGoalShow: true,
    isPreferredSearchShow: true,
    isDefaultQualityShow: true,
    isStreamingFavouritesShow: true,
    isFavouriteWebsitesShow: true,
    // Bottom Navigation Tabs Visibility (Home is always shown)
    isSearchTabShow: true,
    isDownloadTabShow: true,
    isPlayerTabShow: true,

    homeCctCount: 2,
    homeCctUrl: 'https://thekidswear.in/',
    searchCctCount: 2,
    searchCctUrl: 'https://thekidswear.in/',
    downloadCctCount: 2,
    downloadCctUrl: 'https://thekidswear.in/',
    playerCctCount: 2,
    playerCctUrl: 'https://thekidswear.in/',
    cctUrl: 'https://thekidswear.in/',

    // Home Screen Banner
    isHomeBannerShow: true,
    homeBannerShow: true,

    // Player Screen Banner
    isPlayerBannerShow: true,
    playerBannerShow: true,

    // Download Screen Banner
    isDownloadBannerShow: true,
    downloadBannerShow: true,

    // Screen-Specific Banner CCT URLs
    homeBannerCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],
    playerBannerCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],
    downloadBannerCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],
    stepBannerCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],

    // Step CCT (0 = disabled, 1 = 1 random tab, 2 = 2 tabs, etc.)
    stepCctCount: 2,
    stepBannerCctCount: 2,
    stepCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],

    // Full App Back Button CCT (0 = disabled, 1 = 1 random tab, 2 = 2 tabs, etc.)
    backCctCount: 2,
    backCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],
  },
};

/**
 * Report install source to backend and get App config decision.
 * This is the primary call on app launch.
 */
export const reportInstallSource = async (
  installer: string,
  referrer: string,
): Promise<AppConfigModel> => {
  try {
    const deviceId = await getDeviceId();

    const response = await apiClient.post('/app/source', {
      deviceId,
      installer,
      referrer,
    });

    if (response.data?.success && response.data?.data) {
      const data = response.data.data;
      const combinedAdConfig = {
        ...(data.adConfig || {}),
        ...(data.mainScreenConfig || {}),
        ...(data.stepManagement || {}),
        ...(data.bottomMenuConfig || {}),
      };

      return {
        showAds: data.showAds || false,
        adUrl: data.adUrl || null,
        source: data.source || 'unknown',
        isFromAd: data.isFromAd || false,
        adsShow: data.adsShow || false,
        adsConfig: data.adsConfig || null,
        adConfig: combinedAdConfig,
      };
    }
    return DEFAULT_APP_CONFIG;
  } catch (error) {
    console.warn('[AppConfig] Failed to report source — using safe defaults');
    return DEFAULT_APP_CONFIG;
  }
};

/**
 * Get cached app config for device (fast, for subsequent opens).
 */
export const getCachedConfig = async (): Promise<AppConfigModel> => {
  try {
    const deviceId = await getDeviceId();

    const response = await apiClient.get(`/app/config/${deviceId}`);

    if (response.data?.success && response.data?.data) {
      const data = response.data.data;
      const combinedAdConfig = {
        ...(data.adConfig || {}),
        ...(data.mainScreenConfig || {}),
        ...(data.stepManagement || {}),
        ...(data.bottomMenuConfig || {}),
      };

      return {
        showAds: data.showAds || false,
        adUrl: data.adUrl || null,
        source: data.source || 'unknown',
        isFromAd: data.isFromAd || false,
        adsShow: data.adsShow || false,
        adsConfig: data.adsConfig || null,
        adConfig: combinedAdConfig,
      };
    }

    return DEFAULT_APP_CONFIG;
  } catch (error) {
    console.warn(
      '[AppConfig] Failed to get cached config — using safe defaults',
    );
    return DEFAULT_APP_CONFIG;
  }
};
