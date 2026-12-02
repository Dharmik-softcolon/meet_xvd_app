import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing } from '../../theme';
import type { DownloadedVideo } from '../../types/video';

const VideoPlayerScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const video: DownloadedVideo = route.params?.video;
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);

  if (!video) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Video not found</Text>
      </View>
    );
  }

  const fileUri = video.filePath.startsWith('file://')
    ? video.filePath
    : `file://${video.filePath}`;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <TouchableOpacity
        style={[styles.backBtn, { top: insets.top + spacing.sm }]}
        onPress={() => navigation.goBack()}
      >
        <Icon name="arrow-left" size={24} color="#FFF" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.videoWrap}
        activeOpacity={1}
        onPress={() => setPaused(p => !p)}
      >
        <Video
          source={{ uri: fileUri }}
          style={styles.video}
          resizeMode="contain"
          paused={paused}
          onLoad={() => setLoading(false)}
          onError={() => setLoading(false)}
          controls={false}
        />
        {loading && (
          <ActivityIndicator
            size="large"
            color="#2196F3"
            style={styles.loader}
          />
        )}
        {paused && !loading && (
          <View style={styles.pauseOverlay}>
            <Icon name="play-circle" size={72} color="rgba(255,255,255,0.85)" />
          </View>
        )}
      </TouchableOpacity>

      <View style={[styles.infoBar, { paddingBottom: insets.bottom + spacing.md }]}>
        <Text style={styles.title} numberOfLines={2}>
          {video.title}
        </Text>
        <Text style={styles.platform}>{video.platform}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backBtn: {
    position: 'absolute',
    left: spacing.md,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  video: {
    ...StyleSheet.absoluteFillObject,
  },
  loader: {
    position: 'absolute',
    alignSelf: 'center',
  },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  infoBar: {
    padding: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  title: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  platform: {
    color: '#AAA',
    fontSize: 12,
  },
  error: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  errorText: {
    color: '#FFF',
    fontSize: 16,
  },
});

export default VideoPlayerScreen;
