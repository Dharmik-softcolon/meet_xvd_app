declare module 'react-native-play-install-referrer' {
  interface InstallReferrerInfo {
    installReferrer: string;
    referrerClickTimestampSeconds: number;
    installBeginTimestampSeconds: number;
    installVersion: string;
  }

  type InstallReferrerCallback = (
    installReferrerInfo: InstallReferrerInfo,
    error: Error | null,
  ) => void;

  interface PlayInstallReferrerModule {
    getInstallReferrerInfo(callback: InstallReferrerCallback): void;
  }

  const PlayInstallReferrer: PlayInstallReferrerModule;
  export default PlayInstallReferrer;
}
