import ReactNativeBlobUtil from 'react-native-blob-util';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DownloadedVideo, VideoPlatform } from '../types/video';
import {
  detectPlatform,
  isDirectVideoUrl,
  isDirectImageUrl,
  sanitizeFileName,
} from './videoParser';

const DOWNLOADS_KEY = '@xvd_downloads';

const dirs = ReactNativeBlobUtil.fs.dirs;

export async function getDownloads(): Promise<DownloadedVideo[]> {
  try {
    const raw = await AsyncStorage.getItem(DOWNLOADS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as DownloadedVideo[];
  } catch {
    return [];
  }
}

async function saveDownloads(downloads: DownloadedVideo[]): Promise<void> {
  await AsyncStorage.setItem(DOWNLOADS_KEY, JSON.stringify(downloads));
}

export function getDownloadDirectory(): string {
  return `${dirs.DocumentDir}/XVDDownloads`;
}

export async function ensureDownloadDir(): Promise<string> {
  const dir = getDownloadDirectory();
  const exists = await ReactNativeBlobUtil.fs.exists(dir);
  if (!exists) {
    await ReactNativeBlobUtil.fs.mkdir(dir);
  }
  return dir;
}

export interface DownloadProgress {
  received: number;
  total: number;
  percent: number;
}

export async function downloadMedia(
  url: string,
  title: string,
  mediaType: 'video' | 'image' = 'video',
  onProgress?: (progress: DownloadProgress) => void,
): Promise<DownloadedVideo> {
  const normalizedUrl = url.trim();
  const platform = detectPlatform(normalizedUrl);
  const dir = await ensureDownloadDir();
  
  const ext = mediaType === 'image' ? 'jpg' : 'mp4';
  const fileName = `${sanitizeFileName(title)}_${Date.now()}.${ext}`;
  const filePath = `${dir}/${fileName}`;

  const task = ReactNativeBlobUtil.config({
    path: filePath,
    fileCache: true,
    appendExt: ext,
  }).fetch('GET', normalizedUrl);

  if (onProgress) {
    task.progress((received, total) => {
      const r = Number(received);
      const t = Number(total);
      onProgress({
        received: r,
        total: t,
        percent: t > 0 ? Math.round((r / t) * 100) : 0,
      });
    });
  }

  const res = await task;
  const stat = await ReactNativeBlobUtil.fs.stat(res.path());
  const fileSize = Number(stat.size);

  const video: DownloadedVideo = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
    title: title.endsWith(`.${ext}`) ? title : `${title}.${ext}`,
    filePath: res.path(),
    fileSize,
    duration: '00:00',
    platform,
    sourceUrl: normalizedUrl,
    downloadedAt: Date.now(),
    mediaType,
  };

  const downloads = await getDownloads();
  downloads.unshift(video);
  await saveDownloads(downloads);

  return video;
}

export async function deleteDownload(id: string): Promise<void> {
  const downloads = await getDownloads();
  const target = downloads.find(d => d.id === id);
  if (target) {
    const exists = await ReactNativeBlobUtil.fs.exists(target.filePath);
    if (exists) {
      await ReactNativeBlobUtil.fs.unlink(target.filePath);
    }
  }
  await saveDownloads(downloads.filter(d => d.id !== id));
}

export async function resolveMediaUrl(
  pageUrl: string,
  detectedSources: string[],
  mediaType: 'video' | 'image' = 'video'
): Promise<string | null> {
  const isDirect = mediaType === 'image' ? isDirectImageUrl : isDirectVideoUrl;
  const direct = detectedSources.find(isDirect);
  if (direct) return direct;

  if (isDirect(pageUrl)) return pageUrl;

  const anySource = detectedSources.find(
    s => s.startsWith('http') && !s.includes('.m3u8'),
  );
  return anySource || null;
}

export const EXAMPLE_VIDEOS = [
  {
    id: '1',
    title: 'Sample TikTok',
    duration: '00:13',
    platform: 'TikTok' as VideoPlatform,
    thumbnail: 'https://picsum.photos/seed/tiktok1/200/350',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  },
  {
    id: '2',
    title: 'Sample Short',
    duration: '00:15',
    platform: 'YouTube' as VideoPlatform,
    thumbnail: 'https://picsum.photos/seed/short1/200/350',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  },
  {
    id: '3',
    title: 'Sample Clip',
    duration: '00:10',
    platform: 'X' as VideoPlatform,
    thumbnail: 'https://picsum.photos/seed/xclip/200/350',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  },
];
