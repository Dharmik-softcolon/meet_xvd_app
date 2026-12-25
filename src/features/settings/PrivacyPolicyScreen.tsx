import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { spacing } from '../../theme';
import { useTheme } from '../../theme/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { LEGAL_URLS } from '../../config/legalUrls';

const EFFECTIVE_DATE = 'February 17, 2026';
const APP_NAME = 'Privet Video Downloder';
const DEVELOPER_NAME = 'Dharmik';
const CONTACT_EMAIL = 'dharmiik.g@gmail.com';
const COUNTRY = 'India';

const SECTIONS = [
  {
    title: 'Introduction',
    icon: 'information-outline',
    content: `Welcome to ${APP_NAME} ("we," "our," or "us"). We are committed to protecting your privacy and ensuring transparency about how we handle your information. This Privacy Policy explains what information we collect, how we use it, and your rights regarding your data.

By downloading, installing, or using ${APP_NAME}, you agree to the practices described in this Privacy Policy. If you do not agree with this policy, please do not use our application.

This application is developed and maintained by ${DEVELOPER_NAME}, based in ${COUNTRY}.`,
  },
  {
    title: 'Information We Collect',
    icon: 'database-outline',
    content: `We collect the following types of information:

a) Device Information (Automatically Collected):
• Device model, manufacturer, and operating system version
• App version and build number

b) Usage Data (Automatically Collected):
• App interaction data (features used, screens visited)
• Theme preferences and settings
• Download history stored locally on your device

We do NOT collect:
• Personal names, email addresses, or login credentials
• Location data (GPS, network-based, or otherwise)
• Contacts, photos, files, or media
• Payment or financial information
• Advertising identifiers
• Biometric data
• Call logs or SMS data`,
  },
  {
    title: 'How We Use Your Information',
    icon: 'cog-outline',
    content: `We use the collected information for the following purposes:

• To provide and maintain the core functionality of the application, including video downloading and media playing
• To store your preferences, history, and settings locally on your device using secure on-device storage
• To improve and optimize the application's performance and user experience
• To identify and fix technical issues, bugs, and crashes

We do NOT use your information for:
• Targeted advertising or ad personalization
• Selling or renting to third parties
• Profiling or automated decision-making
• Marketing communications or promotional purposes`,
  },
  {
    title: 'Data Storage and Security',
    icon: 'shield-lock-outline',
    content: `a) Local Storage:
The majority of your data (download history, preferences, theme settings) is stored locally on your device using secure on-device storage mechanisms. This data never leaves your device.

b) Security Measures:
We implement appropriate technical and organizational security measures to protect your information, including:
• On-device encrypted storage
• Regular security assessments
• Minimal data collection principle

While we strive to protect your information, no method of electronic transmission or storage is 100% secure. We cannot guarantee absolute security of your data.`,
  },
  {
    title: 'Third-Party Services',
    icon: 'open-in-new',
    content: `Our application uses the following third-party services:

a) Web Browsing:
We use a built-in browser to open external web links within the application for downloading content. When you access external content, the third-party website's own privacy policy applies. We do not control and are not responsible for the privacy practices of these external websites.

b) No Other Third-Party SDKs:
We do not integrate any advertising SDKs (such as Google AdMob), analytics platforms (such as Firebase Analytics or Google Analytics), social media SDKs, or any other third-party data collection services.

We do not share, sell, trade, or otherwise transfer your information to any third parties for their marketing or advertising purposes.`,
  },
  {
    title: 'Data Retention',
    icon: 'clock-outline',
    content: `a) Local Data:
Data stored locally on your device (download history, preferences, settings) is retained until you:
• Clear the application's data or cache
• Uninstall the application
• Manually clear history within the application

b) Deletion:
You can delete all locally stored data at any time by:
• Using the "Clear History" option within the application
• Clearing the app's data from your device settings
• Uninstalling the application`,
  },
  {
    title: 'Your Rights',
    icon: 'account-check-outline',
    content: `You have the following rights regarding your data:

a) Right to Access:
You can view all data stored by the application through the app's History and Settings sections.

b) Right to Deletion:
You can delete all locally stored data at any time through the app settings or by uninstalling the application.

c) Right to Opt-Out:
Since we do not collect personal information for marketing purposes, there is no marketing opt-out necessary. However, you may stop all data collection by uninstalling the application.

d) Data Portability:
As all user data is stored locally on your device, you inherently have full control over your data.`,
  },
  {
    title: 'Changes to This Privacy Policy',
    icon: 'file-edit-outline',
    content: `We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal requirements, or other factors. When we make material changes:

• The "Effective Date" at the top of this policy will be updated
• Continued use of the application after changes constitutes acceptance of the updated policy

We recommend reviewing this Privacy Policy periodically to stay informed about how we protect your information.`,
  },
  {
    title: 'Contact Us',
    icon: 'email-outline',
    content: `If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:

Email: ${CONTACT_EMAIL}
Developers: ${DEVELOPER_NAME}
Location: ${COUNTRY}

We will respond to your inquiry within a reasonable timeframe.`,
  },
];

const PrivacyPolicyScreen = () => {
  const { colors: theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 40 },
        ]}
      >
        {/* Header Badge */}
        <Animated.View entering={FadeInUp.duration(500)}>
          <View style={styles.headerSection}>
            <View
              style={[
                styles.headerBadge,
                { backgroundColor: theme.primary + '12' },
              ]}
            >
              <Icon name="shield-check" size={20} color={theme.primary} />
              <Text style={[styles.headerBadgeText, { color: theme.primary }]}>
                Privacy Policy
              </Text>
            </View>
            <Text
              style={[styles.effectiveDate, { color: theme.textSecondary }]}
            >
              Effective Date: {EFFECTIVE_DATE}
            </Text>
            <Text style={[styles.appName, { color: theme.text }]}>
              {APP_NAME}
            </Text>
          </View>
        </Animated.View>

        {/* Sections */}
        {SECTIONS.map((section, index) => (
          <Animated.View
            key={index}
            entering={FadeInUp.delay(index * 50).duration(500)}
          >
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={styles.sectionHeader}>
                <View
                  style={[
                    styles.sectionIcon,
                    { backgroundColor: theme.primary + '10' },
                  ]}
                >
                  <Icon name={section.icon} size={18} color={theme.primary} />
                </View>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {index + 1}. {section.title}
                </Text>
              </View>
              <Text
                style={[styles.sectionContent, { color: theme.textSecondary }]}
              >
                {section.content}
              </Text>
            </View>
          </Animated.View>
        ))}

        {/* Open Online Privacy Policy Button */}
        <TouchableOpacity
          style={[
            styles.openWebButton,
            { backgroundColor: theme.primary },
          ]}
          onPress={() => Linking.openURL(LEGAL_URLS.privacyPolicy)}
          activeOpacity={0.8}
        >
          <Icon name="open-in-new" size={18} color="#FFFFFF" />
          <Text style={styles.openWebButtonText}>
            Open Online Privacy Policy
          </Text>
        </TouchableOpacity>

        {/* Footer */}
        <View
          style={[
            styles.footer,
            {
              backgroundColor: theme.primary + '08',
              borderColor: theme.primary + '20',
            },
          ]}
        >
          <Icon name="lock-check" size={18} color={theme.primary} />
          <Text style={[styles.footerText, { color: theme.primary }]}>
            Your privacy is important to us. This policy is reviewed and updated
            regularly to ensure compliance with the latest regulations.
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
  // Header
  headerSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
    marginBottom: spacing.md,
  },
  headerBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  effectiveDate: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  appName: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  // Sections
  sectionCard: {
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: 10,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  sectionContent: {
    fontSize: 13,
    lineHeight: 21,
    fontWeight: '400',
  },
  // Footer
  openWebButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    gap: 8,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  openWebButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    gap: 10,
    marginTop: spacing.md,
  },
  footerText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
    lineHeight: 18,
  },
});

export default PrivacyPolicyScreen;
