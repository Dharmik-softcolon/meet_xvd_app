import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  selectedAgeRange: string;
  onSelect: (ageRange: string) => void;
}

const AGE_OPTIONS = [
  {
    id: '18-24',
    label: '18-24',
    icon: 'flower',
    iconColor: '#F472B6',
    circleBgDark: 'rgba(244, 114, 182, 0.2)',
    circleBgLight: 'rgba(244, 114, 182, 0.15)',
    selectedBorder: '#F472B6',
    selectedDot: '#F472B6',
  },
  {
    id: '25-31',
    label: '25-31',
    icon: 'flash',
    iconColor: '#EAB308',
    circleBgDark: 'rgba(30, 41, 59, 0.9)',
    circleBgLight: 'rgba(234, 179, 8, 0.15)',
    selectedBorder: '#EAB308',
    selectedDot: '#EAB308',
  },
  {
    id: '32-39',
    label: '32-39',
    icon: 'fire',
    iconColor: '#FB923C',
    circleBgDark: 'rgba(41, 27, 24, 0.9)',
    circleBgLight: 'rgba(251, 146, 60, 0.15)',
    selectedBorder: '#FB923C',
    selectedDot: '#FB923C',
  },
  {
    id: '40+',
    label: '40+',
    icon: 'creation',
    iconColor: '#FACC15',
    circleBgDark: 'rgba(30, 41, 59, 0.9)',
    circleBgLight: 'rgba(250, 204, 21, 0.15)',
    selectedBorder: '#FACC15',
    selectedDot: '#FACC15',
  },
];

const AgeRangeStep = ({ selectedAgeRange, onSelect }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {/* Title & Subtitle */}
      <Text style={[styles.title, { color: theme.text }]}>Select Age Range</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Pick a range so we can tailor tips and content for you.
      </Text>

      {/* 2x2 Grid */}
      <View style={styles.grid}>
        {AGE_OPTIONS.map(opt => {
          const isSelected = selectedAgeRange === opt.id;
          return (
            <TouchableOpacity
              key={opt.id}
              activeOpacity={0.8}
              onPress={() => onSelect(opt.id)}
              style={[
                styles.card,
                {
                  borderColor: isSelected
                    ? opt.selectedBorder
                    : isDarkMode
                    ? '#232332'
                    : '#E2E8F0',
                  backgroundColor: isSelected
                    ? isDarkMode
                      ? 'rgba(244, 114, 182, 0.14)'
                      : 'rgba(244, 114, 182, 0.1)'
                    : isDarkMode
                    ? '#161622'
                    : '#FFFFFF',
                  ...Platform.select({
                    android: { elevation: isSelected ? 4 : isDarkMode ? 0 : 2 },
                    ios: {
                      shadowColor: isSelected ? opt.selectedBorder : '#000000',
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
                  <View
                    style={[styles.dotFilled, { backgroundColor: opt.selectedDot }]}
                  />
                ) : (
                  <View
                    style={[
                      styles.dotOutline,
                      { borderColor: isDarkMode ? '#374151' : '#CBD5E1' },
                    ]}
                  />
                )}
              </View>

              {/* Icon Circle */}
              <View
                style={[
                  styles.iconCircle,
                  {
                    backgroundColor: isDarkMode ? opt.circleBgDark : opt.circleBgLight,
                  },
                ]}>
                <Icon name={opt.icon} size={30} color={opt.iconColor} />
              </View>

              {/* Label */}
              <Text style={[styles.label, { color: theme.text }]}>{opt.label}</Text>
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
              ? 'rgba(239, 68, 68, 0.08)'
              : 'rgba(239, 68, 68, 0.05)',
            borderColor: isDarkMode
              ? 'rgba(239, 68, 68, 0.25)'
              : 'rgba(239, 68, 68, 0.2)',
          },
        ]}>
        <View style={styles.tipHeader}>
          <View style={styles.tipIconBox}>
            <Icon name="account-group" size={20} color="#FF4D67" />
          </View>
          <View style={styles.badgePill}>
            <Text style={styles.badgeText}>ABOUT THIS STEP</Text>
          </View>
        </View>

        <Text style={[styles.tipTitle, { color: theme.text }]}>Age range, smarter tips</Text>
        <Text style={[styles.tipDesc, { color: theme.textSecondary }]}>
          Your age range helps the app suggest formats, quality defaults, and content guidance that feel right for you.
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
    height: 150,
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
  },
  dotOutline: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 17,
    fontWeight: '700',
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
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FF4D67',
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

export default AgeRangeStep;
