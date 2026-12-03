import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, typography } from '../../theme';
import { useTheme } from '../../theme/useTheme';
import { useStore } from '../../store/useStore';
import AdBanner from '../../components/AdBanner';
import VideoListItem from '../../components/VideoListItem';
import { deleteDownload } from '../../services/downloadService';
import type { VideoPlatform } from '../../types/video';

const FILTERS: (VideoPlatform | 'Downloaded')[] = [
  'Downloaded',
  'Rumble',
  'Vimeo',
  'Threads',
  'Twitch',
];

const PlayerScreen = () => {
  const navigation = useNavigation<any>();
  const { colors: theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<string>('Downloaded');
  const { downloads, loadDownloads, removeDownload } = useStore();

  useEffect(() => {
    loadDownloads();
  }, [loadDownloads]);

  const filteredVideos =
    activeFilter === 'Downloaded'
      ? downloads
      : downloads.filter(v => v.platform === activeFilter);

  const handleDelete = useCallback(
    (id: string, title: string) => {
      Alert.alert('Delete Video', `Remove "${title}"?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteDownload(id);
            removeDownload(id);
          },
        },
      ]);
    },
    [removeDownload],
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.headerArea, { paddingTop: insets.top + spacing.sm }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Player</Text>
          <TouchableOpacity>
            <Icon name="lock-outline" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        {/* Folder */}
        <TouchableOpacity
          style={[
            styles.folderBtn,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Icon name="folder" size={22} color={theme.primary} />
          <Text style={[styles.folderText, { color: theme.text }]}>
            All Videos
          </Text>
          <Icon name="chevron-right" size={22} color={theme.textSecondary} />
        </TouchableOpacity>

        {/* Filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filters}
          contentContainerStyle={styles.filtersContent}
        >
          {FILTERS.map(filter => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    activeFilter === filter
                      ? theme.chipActive
                      : theme.chipInactive,
                  borderColor:
                    activeFilter === filter ? theme.primary : theme.border,
                },
              ]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color:
                      activeFilter === filter
                        ? theme.primary
                        : theme.textSecondary,
                  },
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Video List */}
      <FlatList
        data={filteredVideos}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <VideoListItem
            video={item}
            onPress={() => navigation.navigate('VideoPlayer', { video: item })}
            onMenuPress={() => handleDelete(item.id, item.title)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="video-off-outline" size={48} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No videos found. Download some videos first!
            </Text>
          </View>
        }
        ListHeaderComponent={<AdBanner screen="player" />}
        contentContainerStyle={
          filteredVideos.length === 0 ? styles.emptyList : undefined
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerArea: {
    paddingHorizontal: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h1,
    fontSize: 26,
  },
  folderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  folderText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  filters: {
    marginBottom: spacing.sm,
  },
  filtersContent: {
    gap: spacing.sm,
    paddingRight: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});

export default PlayerScreen;
