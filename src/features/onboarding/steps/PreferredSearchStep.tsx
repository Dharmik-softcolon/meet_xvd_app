import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  selectedSearch: string;
  onSelect: (search: string) => void;
}

const SEARCH_ENGINES = [
  {
    id: 'Brave',
    label: 'Brave',
    icon: 'shield-account',
    iconBg: '#EA580C',
    selectedBorder: '#EA580C',
  },
  {
    id: 'DuckDuckGo',
    label: 'DuckDuckGo',
    icon: 'shield-alert-outline',
    iconBg: '#7C2D12',
    selectedBorder: '#EA580C',
  },
  {
    id: 'Yahoo',
    label: 'Yahoo',
    icon: 'web',
    iconBg: '#6B21A8',
    selectedBorder: '#EA580C',
  },
  {
    id: 'Google',
    label: 'Google',
    icon: 'magnify',
    iconBg: '#1E40AF',
    selectedBorder: '#EA580C',
  },
];

const PreferredSearchStep = ({ selectedSearch, onSelect }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {/* Title & Subtitle */}
      <Text style={[styles.title, { color: theme.text }]}>Preferred Search</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Personalize browsing when you hunt for videos to save.
      </Text>

      {/* 2x2 Grid */}
      <View style={styles.grid}>
        {SEARCH_ENGINES.map(engine => {
          const isSelected = selectedSearch === engine.id;
          return (
            <TouchableOpacity
              key={engine.id}
              activeOpacity={0.8}
              onPress={() => onSelect(engine.id)}
              style={[
                styles.card,
                {
                  borderColor: isSelected
                    ? engine.selectedBorder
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
                      shadowColor: isSelected ? engine.selectedBorder : '#000000',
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
              <View style={[styles.iconBox, { backgroundColor: engine.iconBg }]}>
                <Icon name={engine.icon} size={30} color="#FFFFFF" />
              </View>

              {/* Label */}
              <Text style={[styles.label, { color: theme.text }]}>{engine.label}</Text>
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
              ? 'rgba(234, 88, 12, 0.08)'
              : 'rgba(234, 88, 12, 0.05)',
            borderColor: isDarkMode
              ? 'rgba(234, 88, 12, 0.25)'
              : 'rgba(234, 88, 12, 0.2)',
          },
        ]}>
        <View style={styles.tipHeader}>
          <View style={styles.tipIconBox}>
            <Icon name="magnify" size={20} color="#FF6B00" />
          </View>
          <View style={styles.badgePill}>
            <Text style={styles.badgeText}>APP TIP</Text>
          </View>
        </View>

        <Text style={[styles.tipTitle, { color: theme.text }]}>Your search companion</Text>
        <Text style={[styles.tipDesc, { color: theme.textSecondary }]}>
          When you hunt for videos to save, your preferred search engine can open faster from browse shortcuts in the app.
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
    fontSize: 16,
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
    backgroundColor: 'rgba(234, 88, 12, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(234, 88, 12, 0.18)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FF6B00',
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

export default PreferredSearchStep;
