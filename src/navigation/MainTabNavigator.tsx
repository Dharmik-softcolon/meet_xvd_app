import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../theme/useTheme';
import { useStore, areAdsAllowed } from '../store/useStore';
import { openRandomSequentialCCT } from '../utils/openCCT';

import HomeScreen from '../features/home/HomeScreen';
import SearchScreen from '../features/search/SearchScreen';
import DownloadScreen from '../features/download/DownloadScreen';
import PlayerScreen from '../features/player/PlayerScreen';

const Tab = createBottomTabNavigator();

const isTabEnabled = (val: any, defaultVal = true): boolean => {
  if (val === undefined || val === null) return defaultVal;
  return val === true || val === 'true';
};

const MainTabNavigator = () => {
  const { colors: theme } = useTheme();
  const insets = useSafeAreaInsets();
  const adConfig = useStore(s => s.appConfig.adConfig);

  // Tab Visibility toggles controlled via database (Home is always visible)
  const isSearchTabShow = isTabEnabled(
    (adConfig as any)?.isSearchTabShow ?? (adConfig as any)?.isSearchShow,
    true,
  );
  const isDownloadTabShow = isTabEnabled(
    (adConfig as any)?.isDownloadTabShow ?? (adConfig as any)?.isDownloadShow,
    true,
  );
  const isPlayerTabShow = isTabEnabled(
    (adConfig as any)?.isPlayerTabShow ?? (adConfig as any)?.isPlayerShow,
    true,
  );

  /**
   * Helper to resolve CCT config (count + candidate URLs) for each tab
   * 0 = none / disabled
   * 1 = 1 random CCT
   * 2 = 2 sequential / stacked CCTs
   * 3 = 3 sequential / stacked CCTs...
   */
  const getTabCctConfig = (routeName: string) => {
    const config: any = adConfig || {};
    const fallbackUrls = ['https://thekidswear.in/'];

    const getCandidateUrls = (urls: any, singleUrl: any): string[] => {
      let list: string[] = [];
      if (Array.isArray(urls) && urls.length > 0) {
        list = urls.map(u => String(u).trim()).filter(Boolean);
      } else if (Array.isArray(singleUrl) && singleUrl.length > 0) {
        list = singleUrl.map(u => String(u).trim()).filter(Boolean);
      } else if (typeof urls === 'string' && urls.trim()) {
        list = urls.split(/[,\n]/).map(u => u.trim()).filter(Boolean);
      } else if (typeof singleUrl === 'string' && singleUrl.trim()) {
        list = singleUrl.split(/[,\n]/).map(u => u.trim()).filter(Boolean);
      }
      return list.length > 0 ? list : fallbackUrls;
    };

    switch (routeName) {
      case 'Home':
        return {
          count: Math.max(0, Number(config.homeCctCount !== undefined ? config.homeCctCount : 2) || 0),
          urls: getCandidateUrls(config.homeCctUrls, config.homeCctUrl),
        };
      case 'Search':
        return {
          count: Math.max(0, Number(config.searchCctCount !== undefined ? config.searchCctCount : 2) || 0),
          urls: getCandidateUrls(config.searchCctUrls, config.searchCctUrl),
        };
      case 'Download':
        return {
          count: Math.max(0, Number(config.downloadCctCount !== undefined ? config.downloadCctCount : 2) || 0),
          urls: getCandidateUrls(config.downloadCctUrls, config.downloadCctUrl),
        };
      case 'Player':
        return {
          count: Math.max(0, Number(config.playerCctCount !== undefined ? config.playerCctCount : 2) || 0),
          urls: getCandidateUrls(config.playerCctUrls, config.playerCctUrl),
        };
      default:
        return { count: 0, urls: fallbackUrls };
    }
  };

  return (
    <Tab.Navigator
      backBehavior="none"
      screenOptions={({ route, navigation }) => ({
        headerShown: false,
        tabBarButton: (props) => {
          // If this tab is toggled OFF in DB, do not render its button on bottom bar
          let isTabShow = true;
          if (route.name === 'Search') isTabShow = isSearchTabShow;
          else if (route.name === 'Download') isTabShow = isDownloadTabShow;
          else if (route.name === 'Player') isTabShow = isPlayerTabShow;

          if (!isTabShow) {
            return null;
          }

          const routes = navigation.getState()?.routes;
          const index = navigation.getState()?.index;
          const isTabActive =
            routes && index !== undefined ? routes[index]?.name === route.name : false;
          const cct = getTabCctConfig(route.name);

          return (
            <TouchableOpacity
              {...(props as any)}
              onPress={async () => {
                if (isTabActive) return; // Ignore tapping currently active tab

                // Switch tab underneath immediately so the screen is ready
                navigation.navigate(route.name);

                // If CCT count > 0 and ads allowed, trigger CCT session (1, 2, 3...)
                if (cct.count > 0 && areAdsAllowed(useStore.getState().appConfig)) {
                  try {
                    await openRandomSequentialCCT(cct.urls, cct.count);
                  } catch (e) {
                    console.warn('[MainTabNavigator] Tab CCT error:', e);
                  }
                }
              }}
            />
          );
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home-outline';

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Search':
              iconName = focused ? 'web' : 'web';
              break;
            case 'Download':
              iconName = focused ? 'download' : 'download-outline';
              break;
            case 'Player':
              iconName = focused ? 'play-box' : 'play-box-outline';
              break;
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: theme.tabBar,
            borderTopColor: theme.border,
            height: 60 + (insets.bottom > 0 ? insets.bottom : (Platform.OS === 'ios' ? 20 : 0)),
            paddingBottom: insets.bottom > 0 ? insets.bottom + 2 : (Platform.OS === 'ios' ? 20 : 6),
          },
        ],
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarHideOnKeyboard: true,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          title: 'Search',
          tabBarItemStyle: isSearchTabShow ? undefined : { display: 'none' },
          tabBarStyle: isSearchTabShow
            ? [
                styles.tabBar,
                {
                  backgroundColor: theme.tabBar,
                  borderTopColor: theme.border,
                  height: 60 + (insets.bottom > 0 ? insets.bottom : (Platform.OS === 'ios' ? 20 : 0)),
                  paddingBottom: insets.bottom > 0 ? insets.bottom + 2 : (Platform.OS === 'ios' ? 20 : 6),
                },
              ]
            : { display: 'none' },
        }}
      />
      <Tab.Screen
        name="Download"
        component={DownloadScreen}
        options={{
          title: 'Download',
          tabBarItemStyle: isDownloadTabShow ? undefined : { display: 'none' },
          tabBarStyle: isDownloadTabShow
            ? [
                styles.tabBar,
                {
                  backgroundColor: theme.tabBar,
                  borderTopColor: theme.border,
                  height: 60 + (insets.bottom > 0 ? insets.bottom : (Platform.OS === 'ios' ? 20 : 0)),
                  paddingBottom: insets.bottom > 0 ? insets.bottom + 2 : (Platform.OS === 'ios' ? 20 : 6),
                },
              ]
            : { display: 'none' },
        }}
      />
      <Tab.Screen
        name="Player"
        component={PlayerScreen}
        options={{
          title: 'Player',
          tabBarItemStyle: isPlayerTabShow ? undefined : { display: 'none' },
          tabBarStyle: isPlayerTabShow
            ? [
                styles.tabBar,
                {
                  backgroundColor: theme.tabBar,
                  borderTopColor: theme.border,
                  height: 60 + (insets.bottom > 0 ? insets.bottom : (Platform.OS === 'ios' ? 20 : 0)),
                  paddingBottom: insets.bottom > 0 ? insets.bottom + 2 : (Platform.OS === 'ios' ? 20 : 6),
                },
              ]
            : { display: 'none' },
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    height: 62,
    paddingBottom: Platform.OS === 'ios' ? 20 : 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
});

export default MainTabNavigator;
