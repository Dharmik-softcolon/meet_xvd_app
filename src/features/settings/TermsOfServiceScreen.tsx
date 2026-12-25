import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Linking,
} from 'react-native';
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
        title: 'Acceptance of Terms',
        icon: 'handshake-outline',
        content: `By downloading, installing, accessing, or using ${APP_NAME} ("the App," "our App"), you ("user," "you," "your") agree to be bound by these Terms and Conditions ("Terms"). These Terms constitute a legally binding agreement between you and ${DEVELOPER_NAME} ("we," "our," "us"), the developers and operators of ${APP_NAME}.

If you do not agree to these Terms, you must immediately stop using the App and uninstall it from your device.

These Terms should be read in conjunction with our Privacy Policy, which forms an integral part of this agreement.`,
    },
    {
        title: 'Description of Service',
        icon: 'apps',
        content: `${APP_NAME} is a free utility application that provides the following features:

• Video Downloader: Download videos directly to your device
• Built-in Browser: Browse websites securely inside the app
• Local Player: Play your downloaded media offline
• Download History: Manage your past downloads

The App is provided for personal, non-commercial use only.`,
    },
    {
        title: 'User Conduct',
        icon: 'account-heart-outline',
        content: `By using the App, you agree to:

• Use the App only for its intended purposes as described in these Terms
• Not attempt to reverse engineer, decompile, disassemble, or otherwise derive the source code of the App
• Not attempt to circumvent, disable, or interfere with any security features of the App
• Not use the App for any illegal, unauthorized, or fraudulent purpose
• Not reproduce, distribute, modify, or create derivative works based on the App without our explicit written permission
• Comply with all applicable local, national, and international laws and regulations
• Respect the intellectual property rights of third parties when downloading content`,
    },
    {
        title: 'Intellectual Property',
        icon: 'copyright',
        content: `a) Our Intellectual Property:
The App, including but not limited to its design, layout, user interface, graphics, icons, code, and content, is owned by ${DEVELOPER_NAME} and is protected by applicable intellectual property laws. All rights not expressly granted in these Terms are reserved.

b) Third-Party Content:
Any videos or content you download using the App are the property of their respective owners. You are solely responsible for ensuring you have the right to download and use such content.

c) User License:
We grant you a limited, non-exclusive, non-transferable, revocable license to use the App for personal, non-commercial purposes in accordance with these Terms.`,
    },
    {
        title: 'Disclaimer of Warranty',
        icon: 'alert-outline',
        content: `The App is provided on an "AS IS" and "AS AVAILABLE" basis. We make no warranties or representations regarding the functionality, reliability, or availability of the App.

We do not guarantee that the App will be able to download content from all websites, as website structures and protections vary.`,
    },
    {
        title: 'Limitation of Liability',
        icon: 'shield-alert-outline',
        content: `TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW:

a) ${DEVELOPER_NAME} shall not be liable for any direct, indirect, incidental, special, consequential, or exemplary damages arising from your use of the App.

b) In no event shall our total liability to you exceed the amount you have paid us for the App (which is zero, as the App is free).`,
    },
    {
        title: 'Indemnification',
        icon: 'security',
        content: `You agree to indemnify, defend, and hold harmless ${DEVELOPER_NAME} and their affiliates, officers, agents, and employees from and against any and all claims, liabilities, damages, losses, costs, and expenses (including reasonable attorney's fees) arising from or in connection with:

• Your use or misuse of the App
• Your violation of these Terms
• Your violation of any applicable law or regulation
• Your infringement of any third-party rights, including copyright`,
    },
    {
        title: 'Modifications to the App and Terms',
        icon: 'pencil-outline',
        content: `a) App Modifications:
We reserve the right to modify, update, suspend, or discontinue the App (or any part thereof) at any time, with or without notice.

b) Terms Modifications:
We may revise these Terms from time to time. Your continued use of the App after any changes to these Terms constitutes your acceptance of the revised Terms.`,
    },
    {
        title: 'Contact Information',
        icon: 'email-outline',
        content: `For any questions, concerns, or feedback regarding these Terms and Conditions, please contact us:

Email: ${CONTACT_EMAIL}
Developers: ${DEVELOPER_NAME}
Location: ${COUNTRY}

We will endeavor to respond to all inquiries within 30 business days.`,
    },
];

const TermsOfServiceScreen = () => {
    const { colors: theme } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                    styles.content,
                    { paddingBottom: insets.bottom + 40 },
                ]}>
                {/* Header Badge */}
                <Animated.View entering={FadeInUp.duration(500)}>
                    <View style={styles.headerSection}>
                        <View
                            style={[
                                styles.headerBadge,
                                { backgroundColor: theme.accent + '12' },
                            ]}>
                            <Icon
                                name="file-document-check"
                                size={20}
                                color={theme.accent}
                            />
                            <Text style={[styles.headerBadgeText, { color: theme.accent }]}>
                                Terms & Conditions
                            </Text>
                        </View>
                        <Text
                            style={[styles.effectiveDate, { color: theme.textSecondary }]}>
                            Effective Date: {EFFECTIVE_DATE}
                        </Text>
                        <Text style={[styles.appName, { color: theme.text }]}>
                            {APP_NAME}
                        </Text>
                    </View>
                </Animated.View>

                {/* Important Notice */}
                <Animated.View entering={FadeInUp.delay(50).duration(500)}>
                    <View
                        style={[
                            styles.noticeCard,
                            {
                                backgroundColor: theme.error + '08',
                                borderColor: theme.error + '20',
                            },
                        ]}>
                        <Icon name="alert-circle" size={18} color={theme.error} />
                        <Text style={[styles.noticeText, { color: theme.error }]}>
                            Please read these Terms carefully before using the App. By using
                            the App, you agree to be legally bound by these Terms.
                        </Text>
                    </View>
                </Animated.View>

                {/* Sections */}
                {SECTIONS.map((section, index) => (
                    <Animated.View
                        key={index}
                        entering={FadeInUp.delay((index + 1) * 50).duration(500)}>
                        <View
                            style={[
                                styles.sectionCard,
                                {
                                    backgroundColor: theme.surface,
                                    borderColor: theme.border,
                                },
                            ]}>
                            <View style={styles.sectionHeader}>
                                <View
                                    style={[
                                        styles.sectionIcon,
                                        { backgroundColor: theme.primary + '10' },
                                    ]}>
                                    <Icon
                                        name={section.icon}
                                        size={18}
                                        color={theme.primary}
                                    />
                                </View>
                                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                    {index + 1}. {section.title}
                                </Text>
                            </View>
                            <Text
                                style={[
                                    styles.sectionContent,
                                    { color: theme.textSecondary },
                                ]}>
                                {section.content}
                            </Text>
                        </View>
                    </Animated.View>
                ))}

                {/* Open Online Terms Button */}
                <TouchableOpacity
                    style={[
                        styles.openWebButton,
                        { backgroundColor: theme.accent },
                    ]}
                    onPress={() => Linking.openURL(LEGAL_URLS.termsOfService)}
                    activeOpacity={0.8}>
                    <Icon name="open-in-new" size={18} color="#FFFFFF" />
                    <Text style={styles.openWebButtonText}>
                        Open Online Terms & Conditions
                    </Text>
                </TouchableOpacity>

                {/* Footer */}
                <View
                    style={[
                        styles.footer,
                        {
                            backgroundColor: theme.accent + '08',
                            borderColor: theme.accent + '20',
                        },
                    ]}>
                    <Icon name="check-decagram" size={18} color={theme.accent} />
                    <Text style={[styles.footerText, { color: theme.accent }]}>
                        By continuing to use {APP_NAME}, you acknowledge that you have read,
                        understood, and agree to these Terms and Conditions.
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
    // Notice
    noticeCard: {
        flexDirection: 'row',
        padding: spacing.md,
        borderRadius: 14,
        borderWidth: 1,
        gap: 10,
        marginBottom: spacing.lg,
        alignItems: 'center',
    },
    noticeText: {
        fontSize: 12,
        fontWeight: '600',
        flex: 1,
        lineHeight: 18,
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

export default TermsOfServiceScreen;