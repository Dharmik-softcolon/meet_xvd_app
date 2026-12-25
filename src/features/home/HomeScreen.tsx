import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  BackHandler,
  DeviceEventEmitter,
  AppState,
  type AppStateStatus,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { spacing, typography } from '../../theme';
import { useTheme } from '../../theme/useTheme';
import { useStore, areAdsAllowed } from '../../store/useStore';
import AdBanner from '../../components/AdBanner';
import { EXAMPLE_VIDEOS, downloadMedia } from '../../services/downloadService';
import { formatTimeAgo } from '../../services/videoParser';
import {
  minimizeApp,
  notifyBackPressed,
  checkAndClearRedirectToLanguage,
  setOnboardingActive,
} from '../../utils/launcherManager';

interface ShortcutItem {
  id: string;
  label: string;
  icon: string;
  color: string;
  url?: string;
  tab?: string;
  badge?: string;
}

const SHORTCUTS: ShortcutItem[] = [
  { id: 'rumble', label: 'Rumble', icon: 'play-circle', color: '#85C742', url: 'https://www.rumble.com' },
  { id: 'vimeo', label: 'Vimeo', icon: 'vimeo', color: '#1AB7EA', url: 'https://vimeo.com' },
  { id: 'add', label: 'Browse', icon: 'earth', color: '#00B4D8', tab: 'Search' },
];

const PLATFORM_ICONS: Record<string, { icon: string; color: string }> = {
  TikTok: { icon: 'music-note', color: '#000' },
  YouTube: { icon: 'youtube', color: '#FF0000' },
  X: { icon: 'twitter', color: '#1DA1F2' },
  Rumble: { icon: 'play-circle', color: '#85C742' },
};

const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const { colors: theme } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    downloads,
    loadDownloads,
    browserTabs,
    showExampleCarousel,
    setShowExampleCarousel,
    addDownload,
    setDownloading,
    addBrowserTab,
  } = useStore();

  useEffect(() => {
    loadDownloads();
  }, [loadDownloads]);

  // Activate redirection on Home & Recent Apps while HomeScreen is active,
  // and deactivate when navigating away (e.g. to Settings, FAQ, Player) so other screens remain unaffected
  useEffect(() => {
    const unsubscribeFocus = navigation.addListener('focus', () => {
      setOnboardingActive(true);
    });
    const unsubscribeBlur = navigation.addListener('blur', () => {
      setOnboardingActive(false);
    });

    // Also activate immediately on mount
    setOnboardingActive(true);

    return () => {
      unsubscribeFocus();
      unsubscribeBlur();
      setOnboardingActive(false);
    };
  }, [navigation]);

  // Handle redirection to Language page when user clicks Home or Recent Apps button while on HomeScreen
  useEffect(() => {
    const redirectSub = DeviceEventEmitter.addListener('onRedirectToLanguage', () => {
      navigation.navigate('Onboarding', { targetStep: 'language' });
    });

    const appStateSub = AppState.addEventListener(
      'change',
      async (nextState: AppStateStatus) => {
        if (nextState === 'active') {
          const shouldRedirect = await checkAndClearRedirectToLanguage();
          if (shouldRedirect) {
            navigation.navigate('Onboarding', { targetStep: 'language' });
          }
        }
      },
    );

    return () => {
      redirectSub.remove();
      appStateSub.remove();
    };
  }, [navigation]);

  const appConfig = useStore(s => s.appConfig);
  const adConfig = appConfig.adConfig;

  // Resolve Example Download 3 items dynamically from DB (mainScreenConfig) or fallback to defaults
  const exampleVideosList = useMemo(() => {
    // 1. If explicit array configured in DB
    if (
      adConfig?.exampleVideos &&
      Array.isArray(adConfig.exampleVideos) &&
      adConfig.exampleVideos.length > 0
    ) {
      return adConfig.exampleVideos;
    }

    // 2. Or custom thumbnail image URLs from DB: exampleImage1/2/3 or exampleThumbnails array
    const customImages = [
      adConfig?.exampleImage1 || (adConfig as any)?.exampleThumbnails?.[0],
      adConfig?.exampleImage2 || (adConfig as any)?.exampleThumbnails?.[1],
      adConfig?.exampleImage3 || (adConfig as any)?.exampleThumbnails?.[2],
    ];

    return EXAMPLE_VIDEOS.map((item, idx) => ({
      ...item,
      thumbnail: customImages[idx] || item.thumbnail,
    }));
  }, [adConfig]);

  const isExampleSectionVisible =
    showExampleCarousel &&
    (adConfig?.isExampleDownloadShow === undefined ||
      adConfig?.isExampleDownloadShow === true ||
      (adConfig?.isExampleDownloadShow as any) === 'true');

  const executeShortcut = useCallback(
    (item: (typeof SHORTCUTS)[0]) => {
      if (item.tab) {
        navigation.navigate(item.tab);
        return;
      }
      if (item.url) {
        addBrowserTab(item.url);
        navigation.navigate('Search');
        return;
      }
      Alert.alert('Add Shortcut', 'Custom shortcuts coming soon!');
    },
    [navigation, addBrowserTab],
  );

  const handleShortcut = useCallback(
    (item: (typeof SHORTCUTS)[0]) => {
      executeShortcut(item);
    },
    [executeShortcut],
  );

  const handleExampleDownload = async (example: (typeof EXAMPLE_VIDEOS)[0]) => {
    try {
      setDownloading(true, 0);
      const video = await downloadMedia(
        example.url,
        'Sample Video',
        'video',
        (p: any) => setDownloading(true, p.percent),
      );
      addDownload(video);
      Alert.alert('Downloaded', `"${video.title}" saved successfully!`);
    } catch {
      Alert.alert('Error', 'Failed to download video. Please try again.');
    } finally {
      setDownloading(false, 0);
    }
  };

  const recentDownloads = downloads.slice(0, 5);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.sm },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.appTitle, { color: theme.text }]}>
            Privet Video Downloder
          </Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[
                styles.headerBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              onPress={() => navigation.navigate('Search')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabCount, { color: theme.primary }]}>
                {browserTabs.length}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.headerBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              onPress={() => navigation.navigate('Settings')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Icon name="cog-outline" size={22} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Shortcuts */}
        <View style={styles.shortcuts}>
          {SHORTCUTS.map((item, index) => (
            <Animated.View
              key={item.id}
              entering={FadeInDown.delay(index * 60).springify()}
            >
              <TouchableOpacity
                style={styles.shortcutItem}
                onPress={() => handleShortcut(item)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.shortcutIcon,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Icon name={item.icon} size={28} color={item.color || theme.primary} />
                  {item.badge && (
                    <View style={[styles.hotBadge, { backgroundColor: theme.primary }]}>
                      <Text style={styles.hotBadgeText}>{item.badge}</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.shortcutLabel, { color: theme.textSecondary }]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        {/* Example Download Carousel */}
        {isExampleSectionVisible && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Example Download
              </Text>
              <TouchableOpacity onPress={() => setShowExampleCarousel(false)}>
                <Icon name="close" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {exampleVideosList.map((example: any) => {
                const platformInfo = (PLATFORM_ICONS as any)[example.platform] || {
                  icon: 'play',
                  color: theme.primary,
                };
                return (
                  <TouchableOpacity
                    key={example.id}
                    style={styles.exampleCard}
                    onPress={() => handleExampleDownload(example)}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={{ uri: example.thumbnail }}
                      style={styles.exampleThumb}
                    />
                    <View style={styles.exampleDuration}>
                      <Text style={styles.exampleDurationText}>{example.duration}</Text>
                    </View>
                    <View style={styles.examplePlatform}>
                      <Icon
                        name={platformInfo.icon}
                        size={14}
                        color="#FFF"
                      />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        <AdBanner screen="home" />

        {/* Recent Downloads */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Recent Downloads
          </Text>
          {recentDownloads.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
              <Icon name="download-off" size={40} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No downloads yet. Paste a link or browse videos!
              </Text>
            </View>
          ) : (
            recentDownloads.map(video => (
              <TouchableOpacity
                key={video.id}
                style={[
                  styles.recentItem,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
                onPress={() =>
                  navigation.navigate('VideoPlayer', { video })
                }
              >
                <View style={styles.recentThumbWrap}>
                  <View style={[styles.recentThumb, { backgroundColor: theme.inputBg }]}>
                    <Icon name="play" size={20} color={theme.primary} />
                  </View>
                  <View style={styles.recentDuration}>
                    <Text style={styles.recentDurationText}>{video.duration}</Text>
                  </View>
                </View>
                <View style={styles.recentInfo}>
                  <Text style={[styles.recentTitle, { color: theme.text }]} numberOfLines={1}>
                    {video.title}
                  </Text>
                  <Text style={[styles.recentMeta, { color: theme.textSecondary }]}>
                    {formatTimeAgo(video.downloadedAt)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 24 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  appTitle: {
    ...typography.h1,
    fontSize: 24,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabCount: {
    fontSize: 16,
    fontWeight: '700',
  },
  shortcuts: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  shortcutItem: {
    alignItems: 'center',
    gap: 6,
  },
  shortcutIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  hotBadge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#0284C7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
  },
  hotBadgeText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: '800',
  },
  shortcutLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  section: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.sm,
  },
  exampleCard: {
    width: 104,
    height: 146,
    borderRadius: 14,
    marginRight: spacing.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  exampleThumb: {
    width: '100%',
    height: '100%',
  },
  exampleDuration: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  exampleDurationText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
  },
  examplePlatform: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    padding: spacing.xl,
    borderRadius: 12,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm + 2,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  recentThumbWrap: {
    position: 'relative',
  },
  recentThumb: {
    width: 72,
    height: 52,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recentDuration: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 3,
    borderRadius: 2,
  },
  recentDurationText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '600',
  },
  recentInfo: {
    flex: 1,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  recentMeta: {
    fontSize: 12,
  },
});

export default HomeScreen;
