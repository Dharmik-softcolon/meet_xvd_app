import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

interface Props {
  selectedInterests: string[];
  onToggle: (id: string) => void;
}

const INTERESTS = [
  { id: 'movies', label: 'Movies & TV Shows', emoji: '🎬' },
  { id: 'music', label: 'Music & MP3s', emoji: '🎵' },
  { id: 'streaming', label: 'Live Streaming', emoji: '📺' },
  { id: 'gaming', label: 'Gaming Clips', emoji: '🎮' },
  { id: 'reels', label: 'Short Videos & Reels', emoji: '📱' },
  { id: 'tech', label: 'Tutorials & Tech', emoji: '🧑‍💻' },
  { id: 'sports', label: 'Sports Highlights', emoji: '🏈' },
  { id: 'podcasts', label: 'Podcasts & audiobooks', emoji: '🎧' },
  { id: 'animals', label: 'Cute Animals', emoji: '🐱' },
  { id: 'news', label: 'News & Documents', emoji: '📰' },
  { id: 'travel', label: 'Travel & Food Vlogs', emoji: '🍔' },
  { id: 'concerts', label: 'Concerts & Performances', emoji: '🎤' },
];

const MediaInterestsStep = ({ selectedInterests, onToggle }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {/* Title & Subtitle */}
      <Text style={[styles.title, { color: theme.text }]}>Your Interests</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Select media categories that you download most (up to 5).
      </Text>

      {/* Selected Counter */}
      <Text style={styles.counterText}>
        {selectedInterests.length}/5 selected
      </Text>

      {/* Chips Container */}
      <View style={styles.chipsWrap}>
        {INTERESTS.map(item => {
          const isSelected = selectedInterests.includes(item.label);
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => onToggle(item.label)}
              style={[
                styles.chip,
                {
                  borderColor: isSelected
                    ? '#0284C7'
                    : isDarkMode
                    ? '#1E293B'
                    : '#E2E8F0',
                  backgroundColor: isSelected
                    ? isDarkMode
                      ? 'rgba(56, 189, 248, 0.14)'
                      : 'rgba(2, 132, 199, 0.1)'
                    : isDarkMode
                    ? '#131C31'
                    : '#FFFFFF',
                  ...Platform.select({
                    android: { elevation: isSelected ? 3 : isDarkMode ? 0 : 1 },
                    ios: {
                      shadowColor: isSelected ? '#0284C7' : '#000000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: isSelected ? 0.3 : isDarkMode ? 0 : 0.06,
                      shadowRadius: isSelected ? 6 : 3,
                    },
                  }),
                },
              ]}>
              <Text style={styles.emojiText}>{item.emoji}</Text>
              <Text
                style={[
                  styles.chipLabel,
                  {
                    color: isSelected
                      ? isDarkMode
                        ? '#FFFFFF'
                        : '#0284C7'
                      : theme.text,
                    fontWeight: isSelected ? '700' : '500',
                  },
                ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* About This Step Card */}
      <View
        style={[
          styles.tipCard,
          {
            backgroundColor: isDarkMode
              ? 'rgba(56, 189, 248, 0.08)'
              : 'rgba(2, 132, 199, 0.05)',
            borderColor: isDarkMode
              ? 'rgba(56, 189, 248, 0.25)'
              : 'rgba(2, 132, 199, 0.2)',
          },
        ]}>
        <View style={styles.tipHeader}>
          <View style={styles.tipIconBox}>
            <Icon name="shape-outline" size={20} color="#0EA5E9" />
          </View>
          <View style={styles.badgePill}>
            <Text style={styles.badgeText}>ABOUT THIS STEP</Text>
          </View>
        </View>

        <Text style={[styles.tipTitle, { color: theme.text }]}>Curated media shortcuts</Text>
        <Text style={[styles.tipDesc, { color: theme.textSecondary }]}>
          We use your interests to surface shortcuts, tips, and trending media formats right on your home feed.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  counterText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0284C7',
    marginBottom: 16,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
    justifyContent: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 8,
  },
  emojiText: {
    fontSize: 16,
  },
  chipLabel: {
    fontSize: 14,
  },
  tipCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  tipIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(2, 132, 199, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(2, 132, 199, 0.16)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0EA5E9',
    letterSpacing: 0.6,
  },
  tipTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6,
  },
  tipDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
});

export default MediaInterestsStep;
