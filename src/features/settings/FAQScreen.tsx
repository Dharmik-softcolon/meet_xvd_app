import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { spacing } from '../../theme';
import { useTheme } from '../../theme/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const FAQ_DATA = [
  {
    category: 'General',
    icon: 'information-outline',
    color: '#6366F1',
    questions: [
      {
        q: 'What is Privet Video Downloder?',
        a: 'Privet Video Downloder is a free utility app that helps you download videos directly to your device from various websites, and manage your media.',
      },
      {
        q: 'Is the app free to use?',
        a: 'Yes! The app is completely free to download and use.',
      },
      {
        q: 'Does the app require an internet connection?',
        a: 'Yes, an internet connection is required to browse websites and download videos. However, you can play your downloaded videos offline.',
      },
    ],
  },
  {
    category: 'Downloading',
    icon: 'download',
    color: '#8B5CF6',
    questions: [
      {
        q: 'Where are my downloaded videos saved?',
        a: 'Your downloaded videos are saved in the app\'s internal storage and can be accessed through the Download History section.',
      },
      {
        q: 'Can I download videos from any website?',
        a: 'While we support many platforms, some websites may restrict downloading due to their terms of service or technical protections.',
      },
    ],
  },
  {
    category: 'Data & Privacy',
    icon: 'shield-check-outline',
    color: '#EF4444',
    questions: [
      {
        q: 'Does the app collect my personal data?',
        a: 'We do not collect personal information like names, emails, or location data. See our Privacy Policy for full details.',
      },
      {
        q: 'Where is my data stored?',
        a: 'Your download history and preferences are stored locally on your device.',
      },
    ],
  },
  {
    category: 'Troubleshooting',
    icon: 'wrench-outline',
    color: '#64748B',
    questions: [
      {
        q: 'The app is showing a white screen. What do I do?',
        a: 'Try closing the app completely and reopening it. If the issue persists, clear the app cache from your device settings, or uninstall and reinstall the app.',
      },
      {
        q: 'How do I contact support?',
        a: 'You can reach us at dharmiik.g@gmail.com.',
      },
    ],
  },
];

const FAQItem = ({
                   question,
                   answer,
                   theme,
                 }: {
  question: string;
  answer: string;
  theme: any;
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity
      style={[
        styles.faqItem,
        {
          backgroundColor: theme.surface,
          borderColor: expanded ? theme.primary + '40' : theme.border,
        },
      ]}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.7}>
      <View style={styles.faqHeader}>
        <Text style={[styles.faqQuestion, { color: theme.text }]}>
          {question}
        </Text>
        <View
          style={[
            styles.expandIcon,
            {
              backgroundColor: expanded
                ? theme.primary + '15'
                : theme.background,
            },
          ]}>
          <Icon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={expanded ? theme.primary : theme.textSecondary}
          />
        </View>
      </View>
      {expanded && (
        <Animated.View entering={FadeIn.duration(300)}>
          <View
            style={[styles.faqDivider, { backgroundColor: theme.border }]}
          />
          <Text style={[styles.faqAnswer, { color: theme.textSecondary }]}>
            {answer}
          </Text>
        </Animated.View>
      )}
    </TouchableOpacity>
  );
};

const FAQScreen = () => {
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
        {/* Header */}
        <Animated.View entering={FadeInUp.duration(500)}>
          <View style={styles.headerSection}>
            <View
              style={[
                styles.headerIconBox,
                { backgroundColor: theme.success + '12' },
              ]}
            >
              <Icon
                name="frequently-asked-questions"
                size={32}
                color={theme.success}
              />
            </View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              How can we help?
            </Text>
            <Text
              style={[styles.headerSubtitle, { color: theme.textSecondary }]}
            >
              Find answers to commonly asked questions
            </Text>
          </View>
        </Animated.View>

        {/* FAQ Categories */}
        {FAQ_DATA.map((category, catIndex) => (
          <Animated.View
            key={catIndex}
            entering={FadeInUp.delay(catIndex * 80).duration(500)}
          >
            {/* Category Header */}
            <View style={styles.categoryHeader}>
              <View
                style={[
                  styles.categoryIcon,
                  { backgroundColor: category.color + '12' },
                ]}
              >
                <Icon name={category.icon} size={18} color={category.color} />
              </View>
              <Text style={[styles.categoryTitle, { color: theme.text }]}>
                {category.category}
              </Text>
              <View
                style={[
                  styles.categoryBadge,
                  { backgroundColor: theme.background },
                ]}
              >
                <Text
                  style={[styles.categoryCount, { color: theme.textSecondary }]}
                >
                  {category.questions.length}
                </Text>
              </View>
            </View>

            {/* Questions */}
            {category.questions.map((faq, faqIndex) => (
              <FAQItem
                key={faqIndex}
                question={faq.q}
                answer={faq.a}
                theme={theme}
              />
            ))}
          </Animated.View>
        ))}

        {/* Contact Footer */}
        <Animated.View entering={FadeInUp.delay(500).duration(500)}>
          <View
            style={[
              styles.contactCard,
              {
                backgroundColor: theme.primary + '08',
                borderColor: theme.primary + '20',
              },
            ]}
          >
            <Icon name="email-outline" size={24} color={theme.primary} />
            <View style={styles.contactText}>
              <Text style={[styles.contactTitle, { color: theme.text }]}>
                Still have questions?
              </Text>
              <Text
                style={[styles.contactSubtitle, { color: theme.textSecondary }]}
              >
                Reach out to us at dharmiik.g@gmail.com
              </Text>
            </View>
          </View>
        </Animated.View>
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
  headerIconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '400',
  },
  // Category
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    gap: 10,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  categoryCount: {
    fontSize: 11,
    fontWeight: '700',
  },
  // FAQ Item
  faqItem: {
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    lineHeight: 20,
    marginRight: spacing.sm,
  },
  expandIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faqDivider: {
    height: 1,
    marginVertical: spacing.sm,
  },
  faqAnswer: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '400',
  },
  // Contact
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
    marginTop: spacing.xl,
  },
  contactText: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  contactSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 2,
  },
});

export default FAQScreen;