import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { spacing } from '../../theme';
import { useTheme } from '../../theme/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const APP_VERSION = '1.0.0';
const CONTACT_EMAIL = 'dharmiik.g@gmail.com';

const FEATURES = [
  {
    icon: 'web',
    title: 'Built-in Browser',
    desc: 'Browse any website directly inside the app — no switching apps needed',
    color: '#6C63FF',
  },
  {
    icon: 'download-circle',
    title: 'Video Downloader',
    desc: 'Paste any video URL and download it directly to your device in one tap',
    color: '#00B4D8',
  },
  {
    icon: 'movie-open',
    title: 'Shorts Feed',
    desc: 'Swipe through a TikTok-style vertical shorts feed and download any clip',
    color: '#FF6B6B',
  },
  {
    icon: 'play-box-multiple',
    title: 'Local Player',
    desc: 'Watch all your downloaded videos offline in the built-in media player',
    color: '#00C896',
  },
  {
    icon: 'tab-plus',
    title: 'Multi-Tab Browsing',
    desc: 'Open and manage multiple browser tabs simultaneously for easy navigation',
    color: '#FFB347',
  },
  {
    icon: 'history',
    title: 'Download History',
    desc: 'Track, search and manage all your past downloads in one place',
    color: '#9B59B6',
  },
];

const AboutUsScreen = () => {
  const { colors: theme, isDarkMode } = useTheme();
  const insets = useSafeAreaInsets();

  const handleEmail = () => {
    Linking.openURL(`mailto:${CONTACT_EMAIL}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 40 },
        ]}
      >
        {/* App Logo & Info */}
        <Animated.View entering={FadeInUp.duration(600)}>
          <View style={styles.heroSection}>
            <View
              style={[
                styles.logoContainer,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  shadowColor: theme.primary,
                },
              ]}
            >
              <Image
                source={require('../../assets/images/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={[styles.appName, { color: theme.text }]}>
              Privet Video Downloder
            </Text>
            <View
              style={[
                styles.versionBadge,
                { backgroundColor: theme.primary + '12' },
              ]}
            >
              <Text style={[styles.versionText, { color: theme.primary }]}>
                Version {APP_VERSION}
              </Text>
            </View>
            <Text style={[styles.tagline, { color: theme.textSecondary }]}>
              Download videos from any site, for free
            </Text>
          </View>
        </Animated.View>

        {/* Mission Card */}
        <Animated.View entering={FadeInUp.delay(100).duration(600)}>
          <View
            style={[
              styles.missionCard,
              {
                backgroundColor: theme.primary + '08',
                borderColor: theme.primary + '20',
              },
            ]}
          >
            <Icon name="rocket-launch" size={24} color={theme.primary} />
            <View style={styles.missionText}>
              <Text style={[styles.missionTitle, { color: theme.text }]}>
                Our Mission
              </Text>
              <Text
                style={[styles.missionDesc, { color: theme.textSecondary }]}
              >
                We built Privet Video Downloder to give everyone a simple, powerful,
                and free way to download videos from any website — whether
                it's a social feed, a streaming page, or a short clip. Browse,
                download, and enjoy your videos offline, all in one app.
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Features */}
        <Animated.View entering={FadeInUp.delay(200).duration(600)}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            What We Offer
          </Text>
          <View style={styles.featuresGrid}>
            {FEATURES.map((feature, index) => (
              <Animated.View
                key={index}
                entering={FadeInUp.delay(250 + index * 60).duration(500)}
              >
                <View
                  style={[
                    styles.featureCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.featureIcon,
                      { backgroundColor: feature.color + '12' },
                    ]}
                  >
                    <Icon name={feature.icon} size={22} color={feature.color} />
                  </View>
                  <Text style={[styles.featureTitle, { color: theme.text }]}>
                    {feature.title}
                  </Text>
                  <Text
                    style={[styles.featureDesc, { color: theme.textSecondary }]}
                  >
                    {feature.desc}
                  </Text>
                </View>
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        {/* Developers */}
        <Animated.View entering={FadeInUp.delay(500).duration(600)}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Meet the Team
          </Text>

          <View
            style={[
              styles.teamCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={styles.teamMember}>
              <View
                style={[
                  styles.avatarCircle,
                  { backgroundColor: '#F59E0B' + '20' },
                ]}
              >
                <Text style={[styles.avatarText, { color: '#F59E0B' }]}>D</Text>
              </View>
              <View style={styles.memberInfo}>
                <Text style={[styles.memberName, { color: theme.text }]}>
                  Dharmik
                </Text>
                <Text
                  style={[styles.memberRole, { color: theme.textSecondary }]}
                >
                  Developer
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Contact */}
        <Animated.View entering={FadeInUp.delay(600).duration(600)}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Get in Touch
          </Text>

          <TouchableOpacity
            style={[
              styles.contactCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
            onPress={handleEmail}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.contactIcon,
                { backgroundColor: theme.primary + '12' },
              ]}
            >
              <Icon name="email-outline" size={22} color={theme.primary} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={[styles.contactLabel, { color: theme.text }]}>
                Email Us
              </Text>
              <Text style={[styles.contactValue, { color: theme.primary }]}>
                {CONTACT_EMAIL}
              </Text>
            </View>
            <Icon name="open-in-new" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Disclaimer */}
        <Animated.View entering={FadeInDown.delay(700).duration(600)}>
          <View
            style={[
              styles.disclaimerCard,
              {
                backgroundColor: theme.accent + '08',
                borderColor: theme.accent + '20',
              },
            ]}
          >
            <Icon name="alert-circle-outline" size={18} color={theme.accent} />
            <Text style={[styles.disclaimerText, { color: theme.accent }]}>
              Privet Video Downloder is an independent tool. Please respect the
              copyright and terms of service of the websites you download from.
              Only download content you have permission to download.
            </Text>
          </View>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            Made with ❤️
          </Text>
          <Text
            style={[styles.footerCopyright, { color: theme.textSecondary }]}
          >
            © 2026 "SKD" All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  // Hero
  heroSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoContainer: {
    width: 90,
    height: 90,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    marginBottom: spacing.md,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 16,
  },
  appName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: spacing.sm,
  },
  versionBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 10,
    marginBottom: spacing.sm,
  },
  versionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tagline: {
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'center',
  },
  // Mission
  missionCard: {
    flexDirection: 'row',
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
    marginBottom: spacing.xl,
    alignItems: 'flex-start',
  },
  missionText: {
    flex: 1,
  },
  missionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  missionDesc: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '400',
  },
  // Section
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  // Features
  featuresGrid: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '700',
    flex: 0,
  },
  featureDesc: {
    fontSize: 11,
    fontWeight: '400',
    flex: 1,
  },
  // Team
  teamCard: {
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    marginBottom: spacing.xl,
  },
  teamMember: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '700',
  },
  memberRole: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 2,
  },
  teamDivider: {
    height: 1,
    marginVertical: spacing.md,
  },
  // Contact
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: spacing.xl,
  },
  contactIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  contactValue: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 1,
  },
  // Disclaimer
  disclaimerCard: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  disclaimerText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
    lineHeight: 18,
  },
  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  footerCopyright: {
    fontSize: 11,
    fontWeight: '400',
  },
});

export default AboutUsScreen;
