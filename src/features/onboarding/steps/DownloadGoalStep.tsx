import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

interface Props {
  selectedGoal: string;
  onSelect: (goal: string) => void;
}

const GOALS = [
  {
    id: 'Watch Offline',
    title: 'Watch Offline',
    subtitle: 'Flights, commute & no-signal moments',
    icon: 'airplane',
  },
  {
    id: 'Personal Vault',
    title: 'Personal Vault',
    subtitle: 'Keep favorites forever, neatly saved',
    icon: 'package-variant-closed',
  },
  {
    id: 'Share Faster',
    title: 'Share Faster',
    subtitle: 'Download once, send to friends easily',
    icon: 'tray-arrow-up',
  },
  {
    id: 'Create & Remix',
    title: 'Create & Remix',
    subtitle: 'Clips ready for edits and posts',
    icon: 'magic-staff',
  },
  {
    id: 'Learn Anytime',
    title: 'Learn Anytime',
    subtitle: 'Tutorials & courses on your schedule',
    icon: 'school-outline',
  },
  {
    id: 'Archive Backup',
    title: 'Archive Backup',
    subtitle: 'Protect videos before they disappear',
    icon: 'cloud-outline',
  },
];

const DownloadGoalStep = ({ selectedGoal, onSelect }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {/* Title & Subtitle */}
      <Text style={[styles.title, { color: theme.text }]}>Your Download Goal</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Tell us why you download — we'll tune tips and defaults around it.
      </Text>

      {/* Goal Cards List */}
      <View style={styles.list}>
        {GOALS.map(goal => {
          const isSelected = selectedGoal === goal.id;
          const activeColor = isDarkMode ? '#38BDF8' : '#0284C7';
          return (
            <TouchableOpacity
              key={goal.id}
              activeOpacity={0.8}
              onPress={() => onSelect(goal.id)}
              style={[
                styles.itemCard,
                {
                  borderColor: isSelected
                    ? activeColor
                    : isDarkMode
                    ? '#232332'
                    : '#E2E8F0',
                  backgroundColor: isSelected
                    ? isDarkMode
                      ? 'rgba(56, 189, 248, 0.1)'
                      : 'rgba(2, 132, 199, 0.08)'
                    : isDarkMode
                    ? '#161622'
                    : '#FFFFFF',
                  ...Platform.select({
                    android: { elevation: isSelected ? 3 : isDarkMode ? 0 : 1 },
                    ios: {
                      shadowColor: isSelected ? activeColor : '#000000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: isSelected ? 0.25 : isDarkMode ? 0 : 0.06,
                      shadowRadius: isSelected ? 8 : 3,
                    },
                  }),
                },
              ]}>
              {/* Left Icon & Text */}
              <View style={styles.leftCol}>
                <View style={styles.iconBox}>
                  <Icon
                    name={goal.icon}
                    size={24}
                    color={isSelected ? activeColor : theme.textSecondary}
                  />
                </View>
                <View style={styles.textCol}>
                  <Text
                    style={[
                      styles.itemTitle,
                      { color: theme.text },
                      isSelected && { fontWeight: '800' },
                    ]}>
                    {goal.title}
                  </Text>
                  <Text style={[styles.itemSubtitle, { color: theme.textSecondary }]}>
                    {goal.subtitle}
                  </Text>
                </View>
              </View>

              {/* Right Radio Indicator */}
              <View style={styles.radioBox}>
                {isSelected ? (
                  <View style={[styles.radioSelected, { backgroundColor: activeColor }]}>
                    <Icon name="check" size={14} color="#FFFFFF" />
                  </View>
                ) : (
                  <View
                    style={[
                      styles.radioUnselected,
                      { borderColor: isDarkMode ? '#374151' : '#CBD5E1' },
                    ]}
                  />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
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
    marginBottom: 20,
  },
  list: {
    gap: 12,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  leftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
    paddingRight: 10,
  },
  iconBox: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 3,
  },
  itemSubtitle: {
    fontSize: 13,
    lineHeight: 17,
  },
  radioBox: {
    marginLeft: 8,
  },
  radioSelected: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioUnselected: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
  },
});

export default DownloadGoalStep;
