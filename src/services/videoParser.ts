import type { VideoPlatform } from '../types/video';

const PLATFORM_PATTERNS: { platform: VideoPlatform; patterns: RegExp[] }[] = [
  { platform: 'TikTok', patterns: [/tiktok\.com/i, /vm\.tiktok\.com/i] },
  { platform: 'Rumble', patterns: [/rumble\.com/i] },
  { platform: 'Vimeo', patterns: [/vimeo\.com/i] },
  { platform: 'Threads', patterns: [/threads\.net/i] },
  { platform: 'Twitch', patterns: [/twitch\.tv/i, /clips\.twitch\.tv/i] },
  { platform: 'YouTube', patterns: [/youtube\.com/i, /youtu\.be/i] },
  { platform: 'X', patterns: [/twitter\.com/i, /x\.com/i] },
];

export function detectPlatform(url: string): VideoPlatform {
  for (const { platform, patterns } of PLATFORM_PATTERNS) {
    if (patterns.some(p => p.test(url))) {
      return platform;
    }
  }
  return 'Other';
}

export function isDirectVideoUrl(url: string): boolean {
  return /\.(mp4|webm|m3u8|mov)(\?|$)/i.test(url);
}

export function isDirectImageUrl(url: string): boolean {
  return /\.(jpeg|jpg|png|gif|webp)(\?|$)/i.test(url);
}

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'video';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} Min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} Hour${hours > 1 ? 's' : ''}`;
  const days = Math.floor(hours / 24);
  return `${days} Day${days > 1 ? 's' : ''}`;
}

export const WEBVIEW_VIDEO_DETECT_SCRIPT = `
(function() {
  var videoSources = [];
  var imageSources = [];

  // Scrape Videos
  var videos = document.querySelectorAll('video');
  videos.forEach(function(v) {
    if (v.src) videoSources.push(v.src);
    if (v.currentSrc) videoSources.push(v.currentSrc);
    v.querySelectorAll('source').forEach(function(s) {
      if (s.src) videoSources.push(s.src);
    });
  });
  var ogVideo = document.querySelector('meta[property="og:video"]');
  if (ogVideo && ogVideo.content) videoSources.push(ogVideo.content);
  var ogVideoSecure = document.querySelector('meta[property="og:video:secure_url"]');
  if (ogVideoSecure && ogVideoSecure.content) videoSources.push(ogVideoSecure.content);

  // Scrape Images
  var images = document.querySelectorAll('img');
  images.forEach(function(img) {
    if (img.src && !img.src.startsWith('data:')) {
      // Basic heuristic: ignore tiny icons, tracking pixels
      if (img.naturalWidth > 150 || !img.naturalWidth) {
        imageSources.push(img.src);
      }
    }
  });
  var ogImage = document.querySelector('meta[property="og:image"]');
  if (ogImage && ogImage.content) imageSources.push(ogImage.content);
  var ogImageSecure = document.querySelector('meta[property="og:image:secure_url"]');
  if (ogImageSecure && ogImageSecure.content) imageSources.push(ogImageSecure.content);

  var title = document.title || 'Page';
  var uniqueVideos = videoSources.filter(function(s, i, arr) { return s && arr.indexOf(s) === i; });
  var uniqueImages = imageSources.filter(function(s, i, arr) { return s && arr.indexOf(s) === i; });

  window.ReactNativeWebView.postMessage(JSON.stringify({ 
    type: 'MEDIA_DETECT', 
    title: title, 
    videoSources: uniqueVideos, 
    imageSources: uniqueImages,
    pageUrl: location.href 
  }));
})();
true;
`;
