import React from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

interface Props {
  profileName: string;
  onChangeName: (name: string) => void;
}

const ProfileNameStep = ({ profileName, onChangeName }: Props) => {
  const { colors: theme, isDarkMode } = useTheme();

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {/* Title & Subtitle */}
      <Text style={[styles.title, { color: theme.text }]}>
        Name your Downloader Profile
      </Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Choose a username to personalize your video & audio download profile.
      </Text>

      {/* Profile Name Input Box */}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: isDarkMode ? '#131C31' : '#FFFFFF',
            borderColor: isDarkMode ? '#38BDF8' : '#0284C7',
            ...Platform.select({
              android: { elevation: isDarkMode ? 3 : 2 },
              ios: {
                shadowColor: '#0284C7',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: isDarkMode ? 0.3 : 0.15,
                shadowRadius: 8,
              },
            }),
          },
        ]}>
        <TextInput
          style={[styles.input, { color: theme.text }]}
          value={profileName}
          onChangeText={onChangeName}
          placeholder="Guest"
          placeholderTextColor={theme.textSecondary}
          autoCorrect={false}
          autoCapitalize="words"
          selectionColor="#0284C7"
        />
      </View>

      {/* About This Step Card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: isDarkMode
              ? 'rgba(56, 189, 248, 0.08)'
              : 'rgba(2, 132, 199, 0.05)',
            borderColor: isDarkMode
              ? 'rgba(56, 189, 248, 0.25)'
              : 'rgba(2, 132, 199, 0.2)',
          },
        ]}>
        <View style={styles.cardHeader}>
          <View style={styles.iconCircle}>
            <Icon name="badge-account-outline" size={20} color="#0EA5E9" />
          </View>
          <View style={styles.badgePill}>
            <Text style={styles.badgeText}>ABOUT THIS STEP</Text>
          </View>
        </View>

        <Text style={[styles.cardTitle, { color: theme.text }]}>
          Your downloader identity
        </Text>
        <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>
          A profile name helps personalize your vault, download history, and quick tips inside the app — it stays on your device.
        </Text>

        <View style={styles.bulletList}>
          <View style={styles.bulletItem}>
            <View style={styles.bulletIconCircle}>
              <Icon name="lock-outline" size={14} color="#0EA5E9" />
            </View>
            <Text style={[styles.bulletText, { color: theme.text }]}>
              Your name is stored locally for personalization.
            </Text>
          </View>

          <View style={styles.bulletItem}>
            <View style={styles.bulletIconCircle}>
              <Icon name="pencil-outline" size={14} color="#0EA5E9" />
            </View>
            <Text style={[styles.bulletText, { color: theme.text }]}>
              You can change it later from settings anytime.
            </Text>
          </View>

          <View style={styles.bulletItem}>
            <View style={styles.bulletIconCircle}>
              <Icon name="flash-outline" size={14} color="#0EA5E9" />
            </View>
            <Text style={[styles.bulletText, { color: theme.text }]}>
              A clear name makes your downloads feel like yours.
            </Text>
          </View>
        </View>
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
    marginBottom: 24,
  },
  inputContainer: {
    height: 64,
    borderRadius: 16,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  input: {
    width: '100%',
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    paddingHorizontal: 16,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  iconCircle: {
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
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 18,
  },
  bulletList: {
    gap: 12,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bulletIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(2, 132, 199, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
});

export default ProfileNameStep;
