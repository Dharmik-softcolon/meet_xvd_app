import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  selectedQuality: string;
  onSelect: (quality: string) => void;
}

const QUALITY_OPTIONS = [
  {
    id: 'Auto Best',
    label: 'Auto Best',
    sublabel: 'Smart pick',
    icon: 'creation',
    iconBg: '#DC2626',
    isSpecial: true,
  },
  {
    id: '1080p HD',
    label: '1080p HD',
    sublabel: 'Crisp detail',
    icon: 'high-definition',
    iconBg: '#0369A1',
    isSpecial: false,
  },
  {
    id: '720p',
    label: '720p',
    sublabel: 'Balanced',
    icon: 'quality-high',
    iconBg: '#15803D',
    isSpecial: false,
  },
  {
    id: 'Audio Only',
    label: 'Audio Only',
    sublabel: 'MP3 / M4A',
    icon: 'music-note',
    iconBg: '#92400E',
    isSpecial: false,
  },
];

const DefaultQualityStep = ({ selectedQuality, onSelect }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {/* Title & Subtitle */}
      <Text style={[styles.title, { color: theme.text }]}>Default Quality</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Choose how sharp your downloads should be by default.
      </Text>

      {/* 2x2 Grid */}
      <View style={styles.grid}>
        {QUALITY_OPTIONS.map(opt => {
          const isSelected = selectedQuality === opt.id;
          return (
            <TouchableOpacity
              key={opt.id}
              activeOpacity={0.8}
              onPress={() => onSelect(opt.id)}
              style={[
                styles.card,
                {
                  borderColor: isSelected
                    ? '#EF4444'
                    : isDarkMode
                    ? '#232332'
                    : '#E2E8F0',
                  backgroundColor: isSelected
                    ? isDarkMode
                      ? 'rgba(239, 68, 68, 0.12)'
                      : 'rgba(239, 68, 68, 0.08)'
                    : isDarkMode
                    ? '#161622'
                    : '#FFFFFF',
                  ...Platform.select({
                    android: { elevation: isSelected ? 4 : isDarkMode ? 0 : 2 },
                    ios: {
                      shadowColor: isSelected ? '#EF4444' : '#000000',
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
              <View style={[styles.iconBox, { backgroundColor: opt.iconBg }]}>
                <Icon name={opt.icon} size={28} color="#FFFFFF" />
              </View>

              {/* Labels */}
              <Text style={[styles.label, { color: theme.text }]}>{opt.label}</Text>
              <Text
                style={[
                  styles.sublabel,
                  {
                    color: opt.isSpecial
                      ? '#EF4444'
                      : theme.textSecondary,
                  },
                ]}>
                {opt.sublabel}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* App Tip Card */}
      <View
        style={[
          styles.tipCard,
          {
            backgroundColor: isDarkMode
              ? 'rgba(16, 185, 129, 0.08)'
              : 'rgba(16, 185, 129, 0.06)',
            borderColor: isDarkMode
              ? 'rgba(16, 185, 129, 0.25)'
              : 'rgba(16, 185, 129, 0.2)',
          },
        ]}>
        <View style={styles.tipHeader}>
          <View style={styles.tipIconBox}>
            <Icon name="quality-high" size={20} color="#10B981" />
          </View>
          <View style={styles.badgePill}>
            <Text style={styles.badgeText}>APP TIP</Text>
          </View>
        </View>

        <Text style={[styles.tipTitle, { color: theme.text }]}>Default quality that fits you</Text>
        <Text style={[styles.tipDesc, { color: theme.textSecondary }]}>
          This becomes your usual download quality. You can still override per video, but most saves will feel automatic.
        </Text>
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
    marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 20,
  },
  card: {
    width: cardWidth,
    height: 160,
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
    backgroundColor: '#EF4444',
  },
  dotOutline: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  sublabel: {
    fontSize: 12,
    fontWeight: '500',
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
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#10B981',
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

export default DefaultQualityStep;
