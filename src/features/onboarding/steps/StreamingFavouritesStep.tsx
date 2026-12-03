import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  selectedStreaming: string[];
  onToggle: (id: string) => void;
}

const STREAMING_SERVICES = [
  {
    id: 'Hotstar',
    label: 'Hotstar',
    icon: 'television-play',
    iconBg: '#1E3A8A',
    iconColor: '#60A5FA',
  },
  {
    id: 'Prime Video',
    label: 'Prime Video',
    icon: 'play',
    iconBg: '#0369A1',
    iconColor: '#38BDF8',
  },
  {
    id: 'SonyLIV',
    label: 'SonyLIV',
    icon: 'television-ambient-light',
    iconBg: '#4C1D95',
    iconColor: '#C084FC',
  },
  {
    id: 'JioCinema',
    label: 'JioCinema',
    icon: 'filmstrip',
    iconBg: '#881337',
    iconColor: '#FB7185',
  },
  {
    id: 'Apple TV+',
    label: 'Apple TV+',
    icon: 'apple',
    iconBg: '#374151',
    iconColor: '#E5E7EB',
  },
  {
    id: 'Netflix',
    label: 'Netflix',
    icon: 'movie-open',
    iconBg: '#DC2626',
    iconColor: '#FFFFFF',
  },
];

const StreamingFavouritesStep = ({ selectedStreaming, onToggle }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {/* Title & Subtitle */}
      <Text style={[styles.title, { color: theme.text }]}>Streaming Favourites</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Which services do you watch most? (up to 3)
      </Text>

      {/* Selected Counter */}
      <Text style={styles.counterText}>
        {selectedStreaming.length}/3 selected
      </Text>

      {/* 2x3 Grid */}
      <View style={styles.grid}>
        {STREAMING_SERVICES.map(service => {
          const isSelected = selectedStreaming.includes(service.id);
          return (
            <TouchableOpacity
              key={service.id}
              activeOpacity={0.8}
              onPress={() => onToggle(service.id)}
              style={[
                styles.card,
                {
                  borderColor: isSelected
                    ? '#0284C7'
                    : isDarkMode
                    ? '#1E293B'
                    : '#E2E8F0',
                  backgroundColor: isSelected
                    ? isDarkMode
                      ? 'rgba(56, 189, 248, 0.14)'
                      : 'rgba(2, 132, 199, 0.08)'
                    : isDarkMode
                    ? '#131C31'
                    : '#FFFFFF',
                  ...Platform.select({
                    android: { elevation: isSelected ? 4 : isDarkMode ? 0 : 2 },
                    ios: {
                      shadowColor: isSelected ? '#0284C7' : '#000000',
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
              <View style={[styles.iconBox, { backgroundColor: service.iconBg }]}>
                <Icon name={service.icon} size={28} color={service.iconColor} />
              </View>

              {/* Label */}
              <Text style={[styles.label, { color: theme.text }]}>{service.label}</Text>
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
    color: '#0284C7',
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
    backgroundColor: '#0284C7',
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

export default StreamingFavouritesStep;
