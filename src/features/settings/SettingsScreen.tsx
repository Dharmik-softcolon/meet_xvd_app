import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Image,
  Alert,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { openCCTURL } from '../../utils/openCCT';
import { deleteUserData } from '../../utils/deleteUserData';
import { LEGAL_URLS } from '../../config/legalUrls';
import { typography, spacing } from '../../theme';
import { useTheme } from '../../theme/useTheme';
import { useStore } from '../../store/useStore';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, { FadeInDown } from 'react-native-reanimated';

const SettingsScreen = () => {
  const navigation = useNavigation<any>();
  const { toggleTheme, deviceId } = useStore();
  const { isDarkMode, colors: theme } = useTheme();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteMyData = () => {
    Alert.alert(
      'Delete My Data',
      'This will permanently delete all your download history and app data. This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            const result = await deleteUserData(deviceId);
            setIsDeleting(false);

            if (result.success) {
              Alert.alert('Done', result.message);
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ],
    );
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    toggle,
    value,
    onValueChange,
    color,
    loading,
  }: any) => (
    <TouchableOpacity
      style={[
        styles.settingItem,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
      onPress={onPress}
      disabled={!!toggle || !!loading}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.iconBox,
          { backgroundColor: (color || theme.primary) + '15' },
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={color || theme.primary} />
        ) : (
          <Icon name={icon} size={22} color={color || theme.primary} />
        )}
      </View>
      <View style={styles.settingText}>
        <Text style={[styles.settingTitle, { color: theme.text }]}>
          {title}
        </Text>
        {subtitle && (
          <Text
            style={[styles.settingSubtitle, { color: theme.textSecondary }]}
          >
            {subtitle}
          </Text>
        )}
      </View>
      {toggle ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{
            false: isDarkMode ? '#1E293B' : '#E2E8F0',
            true: theme.primary + '80',
          }}
          thumbColor={
            value ? theme.primary : isDarkMode ? '#334155' : '#F1F5F9'
          }
        />
      ) : (
        <Icon name="chevron-right" size={20} color={theme.textSecondary} />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* App Logo Header */}
      <Animated.View entering={FadeInDown.duration(600)}>
        <View style={styles.logoHeader}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={[styles.logoTitle, { color: theme.text }]}>
            Privet Video Downloder
          </Text>
          <Text style={[styles.logoSubtitle, { color: theme.textSecondary }]}>
            Settings & Preferences
          </Text>
        </View>
      </Animated.View>

      {/* Appearance */}
      <Animated.View entering={FadeInDown.delay(100).duration(600)}>
        <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>
          Appearance
        </Text>
        <SettingItem
          icon={isDarkMode ? 'weather-night' : 'white-balance-sunny'}
          title="Dark Mode"
          subtitle={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          toggle
          value={isDarkMode}
          onValueChange={toggleTheme}
          color={theme.primary}
        />
      </Animated.View>

      {/* Support & Legal */}
      <Animated.View entering={FadeInDown.delay(200).duration(600)}>
        <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>
          Support & Legal
        </Text>
        <SettingItem
          icon="download-multiple"
          title="Download History"
          subtitle="View all downloaded videos"
          onPress={() => navigation.navigate('DownloadHistory')}
          color={theme.primary}
        />
        <SettingItem
          icon="frequently-asked-questions"
          title="FAQ"
          subtitle="Frequently asked questions"
          onPress={() => navigation.navigate('FAQ')}
          color={theme.success}
        />
        <SettingItem
          icon="information-outline"
          title="About Us"
          subtitle="Learn about the app and team"
          onPress={() => navigation.navigate('AboutUs')}
          color="#8B5CF6"
        />
        <SettingItem
          icon="shield-check-outline"
          title="Privacy Policy"
          subtitle="How we handle your data"
          onPress={() => {
            Linking.openURL(LEGAL_URLS.privacyPolicy).catch(() => {
              openCCTURL(LEGAL_URLS.privacyPolicy);
            });
          }}
          color="#6366F1"
        />
        <SettingItem
          icon="file-document-outline"
          title="Terms of Service"
          subtitle="Rules and conditions"
          onPress={() => {
            Linking.openURL(LEGAL_URLS.termsOfService).catch(() => {
              openCCTURL(LEGAL_URLS.termsOfService);
            });
          }}
          color="#F59E0B"
        />
      </Animated.View>

      {/* Privacy & Data */}
      <Animated.View entering={FadeInDown.delay(300).duration(600)}>
        <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>
          Privacy & Data
        </Text>
        <SettingItem
          icon="trash-can-outline"
          title="Delete My Data"
          subtitle="Permanently delete all your data"
          onPress={handleDeleteMyData}
          color="#EF4444"
          loading={isDeleting}
        />
      </Animated.View>

      {/* About */}
      <Animated.View entering={FadeInDown.delay(400).duration(600)}>
        <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>
          About
        </Text>
        <View
          style={[
            styles.aboutCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutLabel, { color: theme.textSecondary }]}>
              App Version
            </Text>
            <Text style={[styles.aboutValue, { color: theme.text }]}>
              1.0.0
            </Text>
          </View>
          <View
            style={[styles.aboutDivider, { backgroundColor: theme.border }]}
          />
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutLabel, { color: theme.textSecondary }]}>
              Developers
            </Text>
            <Text style={[styles.aboutValue, { color: theme.text }]}>
              Dharmik P.
            </Text>
          </View>
          <View
            style={[styles.aboutDivider, { backgroundColor: theme.border }]}
          />
          {/*<View style={styles.aboutRow}>*/}
          {/*  <Text style={[styles.aboutLabel, { color: theme.textSecondary }]}>*/}
          {/*    Contact*/}
          {/*  </Text>*/}
          {/*  <Text style={[styles.aboutValue, { color: theme.primary }]}>*/}
          {/*    dharmiik.g@gmail.com*/}
          {/*  </Text>*/}
          {/*</View>*/}
        </View>

        {/* Made with love footer */}
        <View style={styles.footerInfo}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            Mad With Cure
          </Text>
        </View>
      </Animated.View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  // Logo Header
  logoHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  logoImage: {
    width: 60,
    height: 60,
    borderRadius: 16,
    marginBottom: spacing.sm,
  },
  logoTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  logoSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  // Sections
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    marginLeft: 4,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 16,
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 1,
  },
  // About
  aboutCard: {
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  aboutLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  aboutValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  aboutDivider: {
    height: 1,
    marginVertical: spacing.sm,
  },
  // Footer
  footerInfo: {
    alignItems: 'center',
    marginTop: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  footerText: {
    fontSize: 13,
    fontWeight: '500',
  },
});

export default SettingsScreen;