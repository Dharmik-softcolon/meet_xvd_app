import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
  Image,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing } from '../../theme';
import { useTheme } from '../../theme/useTheme';
import { useStore } from '../../store/useStore';
import {
  downloadMedia,
  resolveMediaUrl,
} from '../../services/downloadService';
import {
  normalizeUrl,
  WEBVIEW_VIDEO_DETECT_SCRIPT,
} from '../../services/videoParser';

const RESTRICTED_DOMAINS = [
  'youtube.com',
  'youtu.be',
  'facebook.com',
  'fb.com',
  'instagram.com',
];

const PlayFirstImage = require('../../assets/play_first_placeholder.png');

const SearchScreen = () => {
  const { colors: theme } = useTheme();
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<any>(null);
  const [urlInput, setUrlInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showTabs, setShowTabs] = useState(false);
  
  const [detectedVideoSources, setDetectedVideoSources] = useState<string[]>([]);
  const [detectedImageSources, setDetectedImageSources] = useState<string[]>([]);
  const [detectedTitle, setDetectedTitle] = useState('Media');
  
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showNoMediaModal, setShowNoMediaModal] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState<'video' | 'image'>('video');

  const {
    browserTabs,
    activeTabId,
    addBrowserTab,
    closeBrowserTab,
    setActiveTab,
    updateBrowserTab,
    addDownload,
    setDownloading,
    isDownloading,
    downloadProgress,
  } = useStore();

  const activeTab =
    browserTabs.find(t => t.id === activeTabId) || browserTabs[0];

  useEffect(() => {
    if (activeTab) {
      setUrlInput(activeTab.url);
    }
  }, [activeTab?.id, activeTab?.url]);

  const navigateTo = useCallback(
    (url: string) => {
      const normalized = normalizeUrl(url);
      if (!normalized || !activeTab) return;
      updateBrowserTab(activeTab.id, { url: normalized });
      setUrlInput(normalized);
    },
    [activeTab, updateBrowserTab],
  );

  const handleRefresh = () => {
    webViewRef.current?.reload();
  };

  const handleDownloadPress = () => {
    webViewRef.current?.injectJavaScript(WEBVIEW_VIDEO_DETECT_SCRIPT);
  };

  const handleWebViewMessage = (event: { nativeEvent: { data: string } }) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'MEDIA_DETECT') {
        const hasVideos = data.videoSources?.length > 0;
        const hasImages = data.imageSources?.length > 0;
        
        setDetectedVideoSources(data.videoSources || []);
        setDetectedImageSources(data.imageSources || []);
        setDetectedTitle(data.title || 'Media');
        
        if (hasVideos || hasImages) {
          setActiveModalTab(hasVideos ? 'video' : 'image');
          setShowDownloadModal(true);
        } else {
          setShowNoMediaModal(true);
        }
      }
    } catch {
      // ignore non-json messages
    }
  };

  const handleDownloadSource = async (sourceUrl: string, mediaType: 'video' | 'image') => {
    setShowDownloadModal(false);
    try {
      setDownloading(true, 0);
      const resolved = await resolveMediaUrl(activeTab?.url || sourceUrl, [sourceUrl], mediaType);
      if (!resolved) {
        Alert.alert('Error', 'Could not resolve media URL.');
        return;
      }
      const media = await downloadMedia(resolved, detectedTitle, mediaType, p =>
        setDownloading(true, p.percent),
      );
      addDownload(media);
      Alert.alert('Downloaded', `"${media.title}" saved to Player!`);
    } catch {
      Alert.alert('Download Failed', 'Unable to download this media.');
    } finally {
      setDownloading(false, 0);
    }
  };

  const handleDownloadPageUrl = async (mediaType: 'video' | 'image') => {
    if (!activeTab) return;
    setShowDownloadModal(false);
    try {
      setDownloading(true, 0);
      const sources = mediaType === 'video' ? detectedVideoSources : detectedImageSources;
      const resolved = await resolveMediaUrl(activeTab.url, sources, mediaType);
      if (!resolved) {
        Alert.alert(
          'No Direct Link',
          'Could not find a downloadable link. Try playing the video first.',
        );
        return;
      }
      const media = await downloadMedia(resolved, detectedTitle, mediaType, p =>
        setDownloading(true, p.percent),
      );
      addDownload(media);
      Alert.alert('Downloaded', `"${media.title}" saved to Player!`);
    } catch {
      Alert.alert('Download Failed', 'Unable to download this media.');
    } finally {
      setDownloading(false, 0);
    }
  };

  const currentSources = activeModalTab === 'video' ? detectedVideoSources : detectedImageSources;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* URL Bar */}
      <View style={[styles.urlBar, { paddingTop: insets.top + spacing.xs, backgroundColor: theme.surface }]}>
        <View style={[styles.urlInputWrap, { backgroundColor: theme.inputBg }]}>
          <Icon name="google" size={18} color={theme.textSecondary} />
          <TextInput
            style={[styles.urlInput, { color: theme.text }]}
            value={urlInput}
            onChangeText={setUrlInput}
            placeholder="Search or enter URL"
            placeholderTextColor={theme.textSecondary}
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={() => navigateTo(urlInput)}
            selectTextOnFocus
          />
          <TouchableOpacity onPress={handleRefresh}>
            <Icon name="refresh" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[styles.tabBtn, { backgroundColor: theme.inputBg }]}
          onPress={() => setShowTabs(true)}
        >
          <Text style={[styles.tabBtnText, { color: theme.text }]}>
            {browserTabs.length}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuBtn}>
          <Icon name="menu" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* WebView */}
      {activeTab && (
        <WebView
          ref={webViewRef}
          source={{ uri: activeTab.url }}
          style={styles.webview}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          onShouldStartLoadWithRequest={(request: { url: string }) => {
            const urlLower = request.url.toLowerCase();
            const isRestricted = RESTRICTED_DOMAINS.some(domain => urlLower.includes(domain));
            if (isRestricted) {
              Alert.alert(
                'Policy Restriction',
                'Your link belongs to this platform and as per our policy we are not allow this on our platform.'
              );
              return false;
            }
            return true;
          }}
          onNavigationStateChange={(navState: { url: string; title?: string }) => {
            updateBrowserTab(activeTab.id, {
              url: navState.url,
              title: navState.title || 'Page',
            });
            setUrlInput(navState.url);
          }}
          onMessage={handleWebViewMessage}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled
          domStorageEnabled
        />
      )}

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      )}

      {/* Download FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={handleDownloadPress}
        disabled={isDownloading}
        activeOpacity={0.85}
      >
        {isDownloading ? (
          <View style={styles.fabInner}>
            <ActivityIndicator color="#FFF" size="small" />
            <Text style={styles.fabProgress}>{downloadProgress}%</Text>
          </View>
        ) : (
          <View style={styles.fabInner}>
            <Icon name="download" size={28} color="#FFFFFF" />
            <Icon name="filmstrip" size={20} color="rgba(255,255,255,0.6)" style={styles.fabFilm} />
          </View>
        )}
      </TouchableOpacity>

      {/* Tabs Modal */}
      <Modal visible={showTabs} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.tabsModal, { backgroundColor: theme.surface }]}>
            <View style={styles.tabsHeader}>
              <Text style={[styles.tabsTitle, { color: theme.text }]}>
                Open Tabs ({browserTabs.length})
              </Text>
              <TouchableOpacity onPress={() => setShowTabs(false)}>
                <Icon name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={browserTabs}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.tabItem,
                    item.id === activeTabId && {
                      backgroundColor: theme.primary + '15',
                    },
                  ]}
                  onPress={() => {
                    setActiveTab(item.id);
                    setShowTabs(false);
                  }}
                >
                  <Icon name="web" size={20} color={theme.primary} />
                  <View style={styles.tabItemInfo}>
                    <Text style={[styles.tabItemTitle, { color: theme.text }]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={[styles.tabItemUrl, { color: theme.textSecondary }]} numberOfLines={1}>
                      {item.url}
                    </Text>
                  </View>
                  {browserTabs.length > 1 && (
                    <TouchableOpacity
                      onPress={() => closeBrowserTab(item.id)}
                      hitSlop={8}
                    >
                      <Icon name="close" size={18} color={theme.textSecondary} />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={[styles.newTabBtn, { backgroundColor: theme.primary }]}
              onPress={() => {
                addBrowserTab();
                setShowTabs(false);
              }}
            >
              <Icon name="plus" size={20} color="#FFF" />
              <Text style={styles.newTabText}>New Tab</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Download Sources Modal */}
      <Modal visible={showDownloadModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.downloadModal, { backgroundColor: theme.surface }]}>
            <Text style={[styles.downloadModalTitle, { color: theme.text }]}>
              Download Media
            </Text>
            <Text style={[styles.downloadModalSub, { color: theme.textSecondary }]} numberOfLines={2}>
              {detectedTitle}
            </Text>
            
            {/* Modal Tabs for Video/Image */}
            <View style={styles.modalTabContainer}>
              <TouchableOpacity 
                style={[
                  styles.modalTab, 
                  activeModalTab === 'video' && { backgroundColor: theme.primary + '20', borderColor: theme.primary }
                ]}
                onPress={() => setActiveModalTab('video')}
              >
                <Icon name="video" size={18} color={activeModalTab === 'video' ? theme.primary : theme.textSecondary} />
                <Text style={[
                  styles.modalTabText, 
                  { color: activeModalTab === 'video' ? theme.primary : theme.textSecondary }
                ]}>
                  Videos ({detectedVideoSources.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[
                  styles.modalTab, 
                  activeModalTab === 'image' && { backgroundColor: theme.primary + '20', borderColor: theme.primary }
                ]}
                onPress={() => setActiveModalTab('image')}
              >
                <Icon name="image" size={18} color={activeModalTab === 'image' ? theme.primary : theme.textSecondary} />
                <Text style={[
                  styles.modalTabText, 
                  { color: activeModalTab === 'image' ? theme.primary : theme.textSecondary }
                ]}>
                  Images ({detectedImageSources.length})
                </Text>
              </TouchableOpacity>
            </View>

            {currentSources.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={{ color: theme.textSecondary }}>No {activeModalTab}s detected.</Text>
              </View>
            ) : (
              <FlatList
                data={currentSources}
                keyExtractor={(item, index) => item + index}
                renderItem={({item}) => (
                  <TouchableOpacity
                    style={[styles.sourceItem, { borderColor: theme.border }]}
                    onPress={() => handleDownloadSource(item, activeModalTab)}
                  >
                    <Icon name={activeModalTab === 'video' ? "video" : "image"} size={20} color={theme.primary} />
                    <Text style={[styles.sourceText, { color: theme.text }]} numberOfLines={1}>
                      {item.slice(0, 60)}...
                    </Text>
                  </TouchableOpacity>
                )}
                style={{ maxHeight: 200 }}
              />
            )}
            
            {currentSources.length > 0 && (
              <TouchableOpacity
                style={[styles.downloadPageBtn, { backgroundColor: theme.primary }]}
                onPress={() => handleDownloadPageUrl(activeModalTab)}
              >
                <Text style={styles.downloadPageBtnText}>Download Best Quality {activeModalTab === 'video' ? 'Video' : 'Image'}</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setShowDownloadModal(false)}>
              <Text style={[styles.cancelText, { color: theme.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* No Media (Play First) Modal */}
      <Modal visible={showNoMediaModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.noMediaModal, { backgroundColor: theme.surface }]}>
            <View style={styles.noMediaImgContainer}>
              <Image 
                source={PlayFirstImage} 
                style={styles.noMediaImage} 
                resizeMode="cover" 
              />
            </View>
            <Text style={[styles.noMediaTitle, { color: theme.text }]}>
              Play the video first to download
            </Text>
            <Text style={[styles.noMediaSub, { color: theme.textSecondary }]}>
              Download button will be available only when Privet Video Downloder detects the videos. <Text style={styles.noMediaHighlight}>Please play the video first</Text> to help detecting videos.
            </Text>
            
            <TouchableOpacity
              style={[styles.gotItBtn, { backgroundColor: theme.primary }]}
              onPress={() => setShowNoMediaModal(false)}
            >
              <Text style={styles.gotItBtnText}>Got it</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => setShowNoMediaModal(false)}>
              <Text style={[styles.reportIssueText, { color: theme.primary }]}>
                Report an issue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  urlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  urlInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  urlInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  tabBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  menuBtn: {
    padding: 4,
  },
  webview: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -20,
    marginTop: -20,
  },
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
  },
  fabInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabFilm: {
    position: 'absolute',
  },
  fabProgress: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  tabsModal: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    paddingBottom: spacing.xl,
  },
  tabsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#333',
  },
  tabsTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  tabItemInfo: {
    flex: 1,
  },
  tabItemTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  tabItemUrl: {
    fontSize: 12,
    marginTop: 2,
  },
  newTabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: spacing.md,
    padding: spacing.md,
    borderRadius: 12,
    gap: spacing.sm,
  },
  newTabText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  downloadModal: {
    margin: spacing.lg,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: 'auto',
    marginTop: 'auto',
  },
  downloadModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  downloadModalSub: {
    fontSize: 13,
    marginBottom: spacing.md,
  },
  modalTabContainer: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  modalTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 8,
    gap: 6,
  },
  modalTabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  sourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  sourceText: {
    flex: 1,
    fontSize: 12,
  },
  downloadPageBtn: {
    padding: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  downloadPageBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelText: {
    textAlign: 'center',
    marginTop: spacing.md,
    fontSize: 14,
  },
  noMediaModal: {
    margin: spacing.lg,
    borderRadius: 24,
    padding: spacing.xl,
    marginBottom: 'auto',
    marginTop: 'auto',
    alignItems: 'center',
  },
  noMediaImgContainer: {
    width: '100%',
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: spacing.lg,
    backgroundColor: '#000',
  },
  noMediaImage: {
    width: '100%',
    height: '100%',
  },
  noMediaTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  noMediaSub: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  noMediaHighlight: {
    color: '#F59E0B',
    fontWeight: '700',
  },
  gotItBtn: {
    width: '100%',
    padding: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  gotItBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  reportIssueText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default SearchScreen;
