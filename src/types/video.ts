export type VideoPlatform =
  | 'TikTok'
  | 'Rumble'
  | 'Vimeo'
  | 'Threads'
  | 'Twitch'
  | 'YouTube'
  | 'X'
  | 'Other';

export interface DownloadedVideo {
  id: string;
  title: string;
  filePath: string;
  fileSize: number;
  duration: string;
  platform: VideoPlatform;
  thumbnail?: string;
  sourceUrl: string;
  downloadedAt: number;
  mediaType?: 'video' | 'image';
}

export interface BrowserTab {
  id: string;
  url: string;
  title: string;
}

export interface ExampleVideo {
  id: string;
  title: string;
  duration: string;
  platform: VideoPlatform;
  thumbnail: string;
  url: string;
}
