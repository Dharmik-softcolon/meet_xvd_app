import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import SettingsScreen from '../features/settings/SettingsScreen';
import AboutUsScreen from '../features/settings/AboutUsScreen';
import FAQScreen from '../features/settings/FAQScreen';
import VideoPlayerScreen from '../features/player/VideoPlayerScreen';
import DownloadHistoryScreen from '../features/download/DownloadHistoryScreen';
import MainTabNavigator from './MainTabNavigator';
import OnboardingScreen from '../features/onboarding/OnboardingScreen';
import { useTheme } from '../theme/useTheme';
import { useStore } from '../store/useStore';

const Stack = createStackNavigator();

const RootNavigator = () => {
  const { colors: theme } = useTheme();
  const hasCompletedOnboarding = useStore(state => state.hasCompletedOnboarding);
  const isLauncherCompleted = useStore(state => state.isLauncherCompleted);
  const adConfig = useStore(state => state.appConfig.adConfig);

  const isLauncherRequired =
    adConfig?.isLauncherShow === true || (adConfig as any)?.isLauncherShow === 'true';

  // Direct to Main only if user completed onboarding AND has default launcher active (if required)
  const shouldGoToMain =
    hasCompletedOnboarding && (!isLauncherRequired || isLauncherCompleted);

  return (
    <Stack.Navigator
      initialRouteName={shouldGoToMain ? 'Main' : 'Onboarding'}
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: theme.border,
        },
        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 20,
          color: theme.text,
        },
        headerTitleAlign: 'center',
        headerTintColor: theme.primary,
        cardStyle: { backgroundColor: theme.background },
      }}
    >
      <Stack.Screen
        name="Onboarding"
        component={OnboardingScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Stack.Screen
        name="AboutUs"
        component={AboutUsScreen}
        options={{ title: 'About Us' }}
      />
      <Stack.Screen
        name="FAQ"
        component={FAQScreen}
        options={{ title: 'FAQ' }}
      />
      <Stack.Screen
        name="VideoPlayer"
        component={VideoPlayerScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="DownloadHistory"
        component={DownloadHistoryScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

export default RootNavigator;
