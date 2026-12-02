import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useStore, areAdsAllowed, type AdConfigModel } from '../store/useStore';
import { useTheme } from '../theme/useTheme';
import { spacing } from '../theme';
import { openBannerDoubleCCT, openRandomDoubleCCT, openRandomSequentialCCT } from '../utils/openCCT';

export type AdBannerScreen = 'home' | 'player' | 'download' | 'step';
export type AdBannerSizeType = 'medium_rectangle' | 'adaptive' | 'banner' | 'step';

interface AdBannerProps {
  screen?: AdBannerScreen;
  mx?: number;
  my?: number;
  size?: AdBannerSizeType;
}

const isScreenBannerEnabled = (screen?: AdBannerScreen, adConfig?: AdConfigModel): boolean => {
  if (!adConfig) return true;

  switch (screen) {
    case 'home': {
      if (adConfig.isHomeBannerShow !== undefined) {
        return (
          adConfig.isHomeBannerShow === true ||
          (adConfig.isHomeBannerShow as any) === 'true'
        );
      }
      if (adConfig.homeBannerShow !== undefined) {
        return (
          adConfig.homeBannerShow === true ||
          (adConfig.homeBannerShow as any) === 'true'
        );
      }
      return true;
    }
    case 'player': {
      if (adConfig.isPlayerBannerShow !== undefined) {
        return (
          adConfig.isPlayerBannerShow === true ||
          (adConfig.isPlayerBannerShow as any) === 'true'
        );
      }
      if (adConfig.playerBannerShow !== undefined) {
        return (
          adConfig.playerBannerShow === true ||
          (adConfig.playerBannerShow as any) === 'true'
        );
      }
      return true;
    }
    case 'download': {
      if (adConfig.isDownloadBannerShow !== undefined) {
        return (
          adConfig.isDownloadBannerShow === true ||
          (adConfig.isDownloadBannerShow as any) === 'true'
        );
      }
      if (adConfig.downloadBannerShow !== undefined) {
        return (
          adConfig.downloadBannerShow === true ||
          (adConfig.downloadBannerShow as any) === 'true'
        );
      }
      return true;
    }
    case 'step': {
      if (adConfig.showStepBannerAd !== undefined) {
        return (
          adConfig.showStepBannerAd === true ||
          (adConfig.showStepBannerAd as any) === 'true'
        );
      }
      if (adConfig.ShowStepBannerAd !== undefined) {
        return (
          adConfig.ShowStepBannerAd === true ||
          (adConfig.ShowStepBannerAd as any) === 'true'
        );
      }
      return true;
    }
    default:
      return true;
  }
};

const parseUrlsList = (raw: any): string[] => {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .flatMap(item => (typeof item === 'string' ? item.split(/[,\n]/) : String(item)))
      .map(u => String(u).trim())
      .filter(u => u.length > 0);
  }
  if (typeof raw === 'string') {
    return raw
      .split(/[,\n]/)
      .map(u => u.trim())
      .filter(u => u.length > 0);
  }
  return [];
};

const getScreenCctUrls = (
  screen?: AdBannerScreen,
  adConfig?: AdConfigModel,
  globalAdUrl?: string | null,
): string[] => {
  if (!adConfig) {
    return globalAdUrl ? [globalAdUrl] : ['https://thekidswear.in/', 'https://thekidswear.in/'];
  }

  let screenUrlsRaw: any;

  switch (screen) {
    case 'home':
      screenUrlsRaw = adConfig.homeBannerCctUrls || (adConfig as any).homeBannerCctUrl;
      break;
    case 'player':
      screenUrlsRaw = adConfig.playerBannerCctUrls || (adConfig as any).playerBannerCctUrl;
      break;
    case 'download':
      screenUrlsRaw = adConfig.downloadBannerCctUrls || (adConfig as any).downloadBannerCctUrl;
      break;
        case 'step':
      screenUrlsRaw =
        (adConfig as any)?.stepCctUrls?.length > 0
          ? (adConfig as any).stepCctUrls
          : (adConfig as any)?.stepBannerCctUrls?.length > 0
          ? (adConfig as any).stepBannerCctUrls
          : (adConfig as any)?.stepCctUrl;
      break;
    default:
      screenUrlsRaw = adConfig.homeBannerCctUrls || (adConfig as any).homeBannerCctUrl;
      break;
  }

  // 1. Try screen-specific multiple URLs
  const screenUrls = parseUrlsList(screenUrlsRaw);
  if (screenUrls.length > 0) {
    return screenUrls;
  }

  // 2. Fall back to app-level adUrl
  if (globalAdUrl && globalAdUrl.trim()) {
    return [globalAdUrl.trim()];
  }

  return ['https://thekidswear.in/', 'https://thekidswear.in/'];
};

const AdBanner = ({ screen = 'home', mx, my, size }: AdBannerProps) => {
  const { colors: theme, isDarkMode } = useTheme();
  const appConfig = useStore(state => state.appConfig);
  const isOpeningRef = useRef(false);

  const isGlobalAllowed = areAdsAllowed(appConfig);
  const isBannerEnabled = isScreenBannerEnabled(screen, appConfig.adConfig);

  // If globally disabled or this screen's banner is turned off, do not display
  if (!isGlobalAllowed || !isBannerEnabled) {
    return null;
  }

  const cctUrls = getScreenCctUrls(screen, appConfig.adConfig, appConfig.adUrl);
  const url1 = cctUrls[0] || 'https://thekidswear.in/';
  const url2 = cctUrls.length > 1 ? cctUrls[1] : url1;

  const bannerTitle = appConfig.adConfig?.bannerTitle || 'Ultra Fast Video Downloader';
  const bannerSubtitle =
    appConfig.adConfig?.bannerSubtitle || 'Download HD videos, reels & status in 1-click';
  const bannerButtonText = appConfig.adConfig?.bannerButtonText || 'INSTALL NOW';

  // Resolve random banner image on every screen from bannerImageUrls (or fallback to single bannerImageUrl)
  const bannerImageUri = React.useMemo(() => {
    const rawList = appConfig.adConfig?.bannerImageUrls;
    let list: string[] = [];

    if (Array.isArray(rawList) && rawList.length > 0) {
      list = rawList
        .flatMap(item => (typeof item === 'string' ? item.split(/[,\n]/) : String(item)))
        .map(u => String(u).trim())
        .filter(u => u.length > 0);
    } else if (typeof rawList === 'string' && (rawList as string).trim()) {
      list = (rawList as string)
        .split(/[,\n]/)
        .map(u => u.trim())
        .filter(u => u.length > 0);
    }

    if (list.length > 0) {
      const randomIdx = Math.floor(Math.random() * list.length);
      return list[randomIdx];
    }

    if (appConfig.adConfig?.bannerImageUrl && appConfig.adConfig.bannerImageUrl.trim()) {
      return appConfig.adConfig.bannerImageUrl.trim();
    }

    return null;
  }, [appConfig.adConfig?.bannerImageUrls, appConfig.adConfig?.bannerImageUrl, screen]);

  const isStep = size === 'step' || screen === 'step';
  const isAdaptive = !isStep && (size === 'adaptive' || size === 'banner');

  const handlePress = async () => {
    if (isOpeningRef.current) return;
    isOpeningRef.current = true;
    try {
      let bannerCount = 2;
      if (isStep) {
        // Step Banner CCT count: check stepBannerCctCount, or fallback to stepCctCount, or default 2
        const raw =
          appConfig.adConfig?.stepBannerCctCount !== undefined
            ? appConfig.adConfig.stepBannerCctCount
            : appConfig.adConfig?.stepCctCount !== undefined
            ? appConfig.adConfig.stepCctCount
            : 2;
        const parsed = Number(raw);
        bannerCount = isNaN(parsed) ? 2 : Math.max(0, parsed);
      } else {
        const raw = (appConfig.adConfig as any)?.bannerCctCount;
        if (raw !== undefined) {
          const parsed = Number(raw);
          bannerCount = isNaN(parsed) ? 2 : Math.max(0, parsed);
        }
      }

      if (bannerCount > 0) {
        await openRandomSequentialCCT(cctUrls, bannerCount);
      }
    } catch (err) {
      console.warn('[AdBanner] Error opening CCT tabs:', err);
    } finally {
      isOpeningRef.current = false;
    }
  };

  // ── 1.7x Height Step Screen Banner (230px height, 1.7x of 135px) ──
  if (isStep) {
    return (
      <View
        style={[
          styles.stepOuter,
          {
            backgroundColor: isDarkMode ? '#161622' : '#FFFFFF',
            borderColor: isDarkMode ? '#27273A' : '#E2E8F0',
          },
          mx !== undefined && { marginHorizontal: mx },
          my !== undefined && { marginVertical: my },
        ]}>
        <TouchableOpacity
          style={styles.stepContent}
          activeOpacity={0.88}
          onPress={handlePress}>
          {/* Top Info Header */}
          <View style={styles.stepHeaderRow}>
            <View style={styles.stepHeaderLeft}>
              <View style={styles.badgeWrap}>
                <Text style={styles.adBadgeText}>AD</Text>
              </View>
              <Text style={styles.stepSponsoredLabel}>Sponsored</Text>
            </View>

            <View style={styles.stepHeaderRight}>
              <Text style={styles.stepRatingText}>★ 4.9</Text>
              <Text style={[styles.stepDotText, { color: theme.textSecondary }]}>•</Text>
              <Text style={[styles.stepSubBadge, { color: theme.textSecondary }]}>Free App</Text>
              <Icon name="information-outline" size={15} color={theme.textSecondary} style={{ marginLeft: 2 }} />
            </View>
          </View>

          {/* Main Content Body: Big Clearly Visible Image + Text */}
          <View style={styles.stepBodyRow}>
            <View style={styles.stepIconWrap}>
              {bannerImageUri ? (
                <Image
                  source={{ uri: bannerImageUri }}
                  style={styles.stepImage}
                  resizeMode="cover"
                />
              ) : (
                <Image
                  source={require('../assets/images/logo.png')}
                  style={styles.stepImage}
                  resizeMode="contain"
                />
              )}
            </View>

            <View style={styles.stepTextWrap}>
              <Text style={[styles.stepTitle, { color: theme.text }]} numberOfLines={2}>
                {bannerTitle}
              </Text>
              <Text
                style={[styles.stepSubtitle, { color: theme.textSecondary }]}
                numberOfLines={2}>
                {bannerSubtitle}
              </Text>
              <View style={styles.stepRatingSmallRow}>
                <Text style={styles.stepRatingStars}>★★★★★</Text>
                <Text style={[styles.stepRatingCount, { color: theme.textSecondary }]}>
                  4.9 (500K+)
                </Text>
              </View>
            </View>
          </View>

          {/* Bottom CTA Button */}
          <View style={styles.stepCtaBtn}>
            <Text style={styles.stepCtaText}>{bannerButtonText}</Text>
            <Icon name="open-in-new" size={16} color="#FFF" style={{ marginLeft: 6 }} />
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  if (isAdaptive) {
    return (
      <View
        style={[
          styles.adaptiveOuter,
          { backgroundColor: theme.surface, borderColor: theme.border },
          mx !== undefined && { marginHorizontal: mx },
          my !== undefined && { marginVertical: my },
        ]}>
        <TouchableOpacity
          style={styles.adaptiveContent}
          activeOpacity={0.85}
          onPress={handlePress}>
          <View style={styles.badgeWrap}>
            <Text style={styles.adBadgeText}>AD</Text>
          </View>

          <View style={styles.adaptiveIconWrap}>
            <Icon name="cloud-download" size={20} color="#FF9500" />
          </View>

          <View style={styles.adaptiveTextWrap}>
            <Text style={[styles.adaptiveTitle, { color: theme.text }]} numberOfLines={1}>
              {bannerTitle}
            </Text>
            <Text
              style={[styles.adaptiveSubtitle, { color: theme.textSecondary }]}
              numberOfLines={1}>
              {bannerSubtitle}
            </Text>
          </View>

          <View style={styles.adaptiveCtaBtn}>
            <Text style={styles.adaptiveCtaText}>{bannerButtonText}</Text>
            <Icon name="arrow-top-right" size={14} color="#FFF" />
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.mediumRectangleWrapper,
        {
          backgroundColor: isDarkMode ? '#1E1E26' : '#F7F7FA',
          borderColor: isDarkMode ? '#2D2D3D' : '#E0E0EA',
        },
        mx !== undefined && { marginHorizontal: mx },
        my !== undefined && { marginVertical: my },
      ]}>
      <TouchableOpacity
        style={styles.mediumRectangleContent}
        activeOpacity={0.88}
        onPress={handlePress}>
        {/* Top Header Row with AD Badge and Info */}
        <View style={styles.cardHeader}>
          <View style={styles.badgeWrap}>
            <Text style={styles.adBadgeText}>AD</Text>
          </View>
          <Text style={styles.sponsoredLabel}>Sponsored</Text>
          <View style={{ flex: 1 }} />
          <Icon name="information-outline" size={16} color={theme.textSecondary} />
        </View>

        {bannerImageUri ? (
          <Image
            source={{ uri: bannerImageUri }}
            style={styles.bannerImage}
            resizeMode="cover"
          />
        ) : (
          /* Attractive Card Body */
          <View style={styles.cardBody}>
            <View style={styles.iconCircle}>
              <Icon name="lightning-bolt" size={34} color="#FFD700" />
            </View>

            <Text style={[styles.bannerTitle, { color: theme.text }]} numberOfLines={1}>
              {bannerTitle}
            </Text>

            <Text
              style={[styles.bannerSubtitle, { color: theme.textSecondary }]}
              numberOfLines={2}>
              {bannerSubtitle}
            </Text>

            <View style={styles.ratingRow}>
              <Text style={styles.ratingStars}>★★★★★</Text>
              <Text style={[styles.ratingCount, { color: theme.textSecondary }]}>
                4.9 • 500K+ Downloads
              </Text>
            </View>
          </View>
        )}

        {/* Bottom CTA Button */}
        <View style={styles.ctaButton}>
          <Text style={styles.ctaButtonText}>{bannerButtonText}</Text>
          <Icon name="open-in-new" size={16} color="#FFF" style={styles.ctaIcon} />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  // ── 300x250 Medium Rectangle Styles (Scaled 1.7x to ~400px) ──
  mediumRectangleWrapper: {
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    borderWidth: 1.5,
    borderRadius: 18,
    minHeight: 400,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    overflow: 'hidden',
  },
  mediumRectangleContent: {
    padding: 16,
    justifyContent: 'space-between',
    minHeight: 395,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeWrap: {
    backgroundColor: '#FF9500',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 6,
  },
  adBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  sponsoredLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
  },
  cardBody: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 149, 0, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.25)',
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  bannerSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingStars: {
    color: '#FFB800',
    fontSize: 14,
    marginRight: 6,
  },
  ratingCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  bannerImage: {
    width: '100%',
    height: 235,
    borderRadius: 12,
    marginVertical: 8,
  },
  ctaButton: {
    backgroundColor: '#FF9500',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 8,
    elevation: 2,
  },
  ctaButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  ctaIcon: {
    marginLeft: 6,
  },

  // ── Adaptive Banner Styles ──
  adaptiveOuter: {
    width: '100%',
    minHeight: 56,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  adaptiveContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  adaptiveIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 149, 0, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  adaptiveTextWrap: {
    flex: 1,
    marginRight: 8,
  },
  adaptiveTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  adaptiveSubtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  adaptiveCtaBtn: {
    backgroundColor: '#FF9500',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  adaptiveCtaText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
    marginRight: 4,
  },

  // ── 1.7x Height Step Screen Banner Styles (230px height, 1.7x of 135px) ──
  stepOuter: {
    width: '100%',
    height: 230,
    borderRadius: 18,
    borderWidth: 1.5,
    overflow: 'hidden',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  stepContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'space-between',
  },
  stepHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepSponsoredLabel: {
    fontSize: 11,
    color: '#8E8E93',
    fontWeight: '600',
    marginLeft: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stepHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepRatingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFB800',
  },
  stepDotText: {
    fontSize: 10,
    marginHorizontal: 4,
  },
  stepSubBadge: {
    fontSize: 11,
    fontWeight: '600',
    marginRight: 2,
  },
  stepBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginVertical: 8,
  },
  stepIconWrap: {
    width: 84,
    height: 84,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 149, 0, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginRight: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.25)',
  },
  stepImage: {
    width: 84,
    height: 84,
    borderRadius: 16,
  },
  stepTextWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
    lineHeight: 19,
  },
  stepSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 4,
  },
  stepRatingSmallRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  stepRatingStars: {
    color: '#FFB800',
    fontSize: 12,
    marginRight: 4,
  },
  stepRatingCount: {
    fontSize: 11,
    fontWeight: '500',
  },
  stepCtaBtn: {
    backgroundColor: '#FF9500',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 10,
    elevation: 2,
  },
  stepCtaText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});

export default AdBanner;
