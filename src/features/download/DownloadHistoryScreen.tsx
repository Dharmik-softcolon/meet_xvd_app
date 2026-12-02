import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, typography } from '../../theme';
import { useTheme } from '../../theme/useTheme';
import { useStore } from '../../store/useStore';
import VideoListItem from '../../components/VideoListItem';
import AdBanner from '../../components/AdBanner';

const DownloadHistoryScreen = () => {
  const navigation = useNavigation<any>();
  const { colors: theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { downloads, loadDownloads } = useStore();

  useEffect(() => {
    loadDownloads();
  }, [loadDownloads]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Download History</Text>
        <View style={{ width: 24 }} />
      </View>

      <AdBanner screen="download" />

      <FlatList
        data={downloads}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <VideoListItem
            video={item}
            showTimeAgo
            onPress={() => navigation.navigate('VideoPlayer', { video: item })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="history" size={48} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No download history yet
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h3,
    fontSize: 18,
  },
  empty: {
    alignItems: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  emptyText: {
    fontSize: 14,
  },
});

export default DownloadHistoryScreen;
