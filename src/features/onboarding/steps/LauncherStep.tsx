import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  AppState,
  type AppStateStatus,
  Image,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore, areAdsAllowed } from '../../../store/useStore';
import StepBannerAd from '../../../components/StepBannerAd';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';
import { LEGAL_URLS } from '../../../config/legalUrls';
import { openCCTURL } from '../../../utils/openCCT';
import { requestDefaultLauncher, checkIsDefaultLauncher } from '../../../utils/launcherManager';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  onAccept: () => void;
}

const LauncherStep = ({ onAccept }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();
  const insets = useSafeAreaInsets();
  const appConfig = useStore(s => s.appConfig);
  const adsEnabled = areAdsAllowed(appConfig);
  const showStepBannerAd =
    adsEnabled &&
    (appConfig.adConfig?.ShowStepBannerAd !== undefined || appConfig.adConfig?.showStepBannerAd !== undefined
      ? appConfig.adConfig?.ShowStepBannerAd === true ||
        appConfig.adConfig?.showStepBannerAd === true ||
        (appConfig.adConfig?.ShowStepBannerAd as any) === 'true' ||
        (appConfig.adConfig?.showStepBannerAd as any) === 'true'
      : true);

  const setLauncherCompleted = useStore(s => s.setLauncherCompleted);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // Prompt user with the native system dialog or system home settings:
      // "Set [App] as your default home app?" [Cancel] [Set as default]
      const wasSet = await requestDefaultLauncher();

      if (wasSet) {
        // User explicitly chose "Set as default"
        setLauncherCompleted(true);
        await AsyncStorage.setItem('@xvd_launcher_completed', 'true');
        onAccept();
      } else {
        // User clicked "Cancel" or dismissed the system dialog
        // Keep user on the Launcher step screen (never advance without explicit user action)
        console.log('[LauncherStep] User chose Cancel or dismissed dialog — staying on Launcher screen');
      }
    } catch (e) {
      console.warn('[LauncherStep] Error during launcher selection:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPrivacy = () => {
    if (LEGAL_URLS.privacyPolicy) {
      openCCTURL(LEGAL_URLS.privacyPolicy);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Banner Ad at Top (if enabled) */}
      {showStepBannerAd && (
        <View style={styles.topBannerBox}>
          <StepBannerAd />
        </View>
      )}

      {/* Main Content Area */}
      <View style={styles.centerContent}>
        {/* Top "Choose Default Home App" Card (Exact design matching mockup) */}
        <Animated.View
          entering={FadeInUp.delay(100).duration(600)}
          style={[
            styles.mockCard,
            {
              backgroundColor: isDarkMode ? '#131C31' : '#F8FAFC',
              borderColor: isDarkMode ? '#1E293B' : '#E2E8F0',
            },
          ]}>
          <Text style={[styles.mockCardTitle, { color: theme.text }]}>
            Choose Default Home App
          </Text>

          {/* Selected Option Box */}
          <View
            style={[
              styles.selectedOptionBox,
              {
                backgroundColor: isDarkMode ? '#0F2942' : '#E0F2FE',
                borderColor: isDarkMode ? '#0369A1' : '#BAE6FD',
              },
            ]}>
            {/* Custom Purple Radio Button */}
            <View style={styles.radioOuter}>
              <View style={styles.radioInner} />
            </View>

            {/* App Icon */}
            <Image
              source={require('../../../assets/images/logo.png')}
              style={styles.appIcon}
              resizeMode="contain"
            />

            {/* App Name */}
            <View style={styles.appNameContainer}>
              <Text style={[styles.appNameText, { color: theme.text }]} numberOfLines={2}>
                Privet Video Downloder{'\n'}2026
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Text Section Below Card */}
        <Animated.View entering={FadeInUp.delay(250).duration(500)} style={styles.textContainer}>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            PRIVET VIDEO DOWNLODER DESKTOP
          </Text>
          <Text style={[styles.title, { color: theme.text }]}>
            Set As Default Launcher
          </Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            Set Privet Video Downloder Home as your default launcher app to unlock swift swipe gestures, and premium desktop features.
          </Text>
        </Animated.View>
      </View>

      {/* Bottom Section: Continue Button + Privacy Policy */}
      <Animated.View
        entering={FadeInDown.delay(400).duration(500)}
        style={[
          styles.bottomSection,
          {
            paddingBottom: insets.bottom > 0 ? insets.bottom + 12 : spacing.xl,
          },
        ]}>
        <TouchableOpacity
          style={[styles.continueBtn, loading && { opacity: 0.8 }]}
          activeOpacity={0.85}
          disabled={loading}
          onPress={handleContinue}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.continueBtnText}>Continue</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleOpenPrivacy}
          style={styles.privacyBtn}>
          <Text style={styles.privacyText}>Privacy Policy</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBannerBox: {
    paddingHorizontal: spacing.lg,
    paddingTop: 4,
    paddingBottom: 4,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  mockCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 24,
    borderWidth: 1,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
    marginBottom: spacing.xxl,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  mockCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  selectedOptionBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2.2,
    borderColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0284C7',
  },
  appIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  appNameContainer: {
    flex: 1,
  },
  appNameText: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textAlign: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: spacing.sm,
  },
  bottomSection: {
    paddingHorizontal: spacing.xl,
    gap: 14,
    alignItems: 'center',
  },
  continueBtn: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  continueBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  privacyBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  privacyText: {
    color: '#0284C7',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default LauncherStep;
