import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../theme/useTheme';
import { spacing } from '../theme';
import { formatFileSize, formatTimeAgo } from '../services/videoParser';
import type { DownloadedVideo } from '../types/video';

interface VideoListItemProps {
  video: DownloadedVideo;
  onPress: () => void;
  onMenuPress?: () => void;
  showTimeAgo?: boolean;
}

const VideoListItem = ({
  video,
  onPress,
  onMenuPress,
  showTimeAgo = false,
}: VideoListItemProps) => {
  const { colors: theme } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: theme.background }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.thumbnailWrap}>
        {video.thumbnail ? (
          <Image source={{ uri: video.thumbnail }} style={styles.thumbnail} />
        ) : (
          <View style={[styles.thumbnail, styles.thumbnailPlaceholder, { backgroundColor: theme.surface }]}>
            <Icon name="play-circle-outline" size={32} color={theme.textSecondary} />
          </View>
        )}
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{video.duration}</Text>
        </View>
      </View>

      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {video.title}
        </Text>
        <Text style={[styles.meta, { color: theme.textSecondary }]}>
          {showTimeAgo
            ? formatTimeAgo(video.downloadedAt)
            : formatFileSize(video.fileSize)}
        </Text>
      </View>

      {onMenuPress && (
        <TouchableOpacity onPress={onMenuPress} style={styles.menuBtn} hitSlop={12}>
          <Icon name="dots-vertical" size={22} color={theme.textSecondary} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: spacing.md,
  },
  thumbnailWrap: {
    position: 'relative',
  },
  thumbnail: {
    width: 80,
    height: 56,
    borderRadius: 6,
  },
  thumbnailPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  durationText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  meta: {
    fontSize: 12,
  },
  menuBtn: {
    padding: 4,
  },
});

export default VideoListItem;
