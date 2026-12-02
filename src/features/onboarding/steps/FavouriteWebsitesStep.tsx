import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  selectedWebsites: string[];
  onToggle: (id: string) => void;
}

const WEBSITES = [
  {
    id: 'Video Hub',
    label: 'Video Hub',
    icon: 'share-variant-outline',
    iconBg: '#EA580C',
    iconColor: '#FFFFFF',
    selectedBorder: '#EA580C',
  },
  {
    id: 'Clips Lab',
    label: 'Clips Lab',
    icon: 'movie-star',
    iconBg: '#9D174D',
    iconColor: '#F472B6',
    selectedBorder: '#EA580C',
  },
  {
    id: 'Reels Zone',
    label: 'Reels Zone',
    icon: 'motion-play',
    iconBg: '#831843',
    iconColor: '#EC4899',
    selectedBorder: '#EA580C',
  },
  {
    id: 'TikTok Web',
    label: 'TikTok Web',
    icon: 'music-note',
    iconBg: '#0E7490',
    iconColor: '#38BDF8',
    selectedBorder: '#EA580C',
  },
  {
    id: 'Social Feed',
    label: 'Social Feed',
    icon: 'layers-triple',
    iconBg: '#1D4ED8',
    iconColor: '#60A5FA',
    selectedBorder: '#EA580C',
  },
  {
    id: 'Media Vault',
    label: 'Media Vault',
    icon: 'folder-star-outline',
    iconBg: '#0F766E',
    iconColor: '#2DD4BF',
    selectedBorder: '#EA580C',
  },
];

const FavouriteWebsitesStep = ({ selectedWebsites, onToggle }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {/* Title & Subtitle */}
      <Text style={[styles.title, { color: theme.text }]}>Favourite Websites</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Pick sites you want quick access to (up to 3).
      </Text>

      {/* Selected Counter */}
      <Text style={styles.counterText}>
        {selectedWebsites.length}/3 selected
      </Text>

      {/* 2x3 Grid */}
      <View style={styles.grid}>
        {WEBSITES.map(site => {
          const isSelected = selectedWebsites.includes(site.id);
          return (
            <TouchableOpacity
              key={site.id}
              activeOpacity={0.8}
              onPress={() => onToggle(site.id)}
              style={[
                styles.card,
                {
                  borderColor: isSelected
                    ? site.selectedBorder
                    : isDarkMode
                    ? '#232332'
                    : '#E2E8F0',
                  backgroundColor: isSelected
                    ? isDarkMode
                      ? 'rgba(234, 88, 12, 0.12)'
                      : 'rgba(234, 88, 12, 0.08)'
                    : isDarkMode
                    ? '#161622'
                    : '#FFFFFF',
                  ...Platform.select({
                    android: { elevation: isSelected ? 4 : isDarkMode ? 0 : 2 },
                    ios: {
                      shadowColor: isSelected ? site.selectedBorder : '#000000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: isSelected ? 0.35 : isDarkMode ? 0 : 0.08,
                      shadowRadius: isSelected ? 10 : 4,
                    },
                  }),
                },
              ]}>
              {/* Radio Indicator */}
              <View style={styles.radioWrapper}>
                {isSelected ? (
                  <View style={styles.dotFilled} />
                ) : (
                  <View
                    style={[
                      styles.dotOutline,
                      { borderColor: isDarkMode ? '#374151' : '#CBD5E1' },
                    ]}
                  />
                )}
              </View>

              {/* Icon Container */}
              <View style={[styles.iconBox, { backgroundColor: site.iconBg }]}>
                <Icon name={site.icon} size={28} color={site.iconColor} />
              </View>

              {/* Label */}
              <Text style={[styles.label, { color: theme.text }]}>{site.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
};

const cardWidth = (SCREEN_WIDTH - spacing.lg * 2 - 14) / 2;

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
    marginBottom: 10,
  },
  counterText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#EF4444',
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 20,
  },
  card: {
    width: cardWidth,
    height: 154,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  radioWrapper: {
    position: 'absolute',
    top: 14,
    right: 14,
  },
  dotFilled: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#EA580C',
  },
  dotOutline: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
});

export default FavouriteWebsitesStep;
