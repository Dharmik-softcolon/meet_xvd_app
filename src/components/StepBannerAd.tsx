import React, { useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import AdBanner from './AdBanner';
import { useStore, areAdsAllowed } from '../store/useStore';

interface StepBannerAdProps {
  adUnitId?: string;
}

const StepBannerAd: React.FC<StepBannerAdProps> = () => {
  const appConfig = useStore(state => state.appConfig);

  const adConfig = appConfig.adConfig;
  const isEnabled =
    adConfig?.ShowStepBannerAd !== undefined || adConfig?.showStepBannerAd !== undefined
      ? adConfig?.ShowStepBannerAd === true ||
        adConfig?.showStepBannerAd === true ||
        (adConfig?.ShowStepBannerAd as any) === 'true' ||
        (adConfig?.showStepBannerAd as any) === 'true'
      : true;

  if (!areAdsAllowed(appConfig) || !isEnabled) {
    return null;
  }

  return (
    <View style={styles.container}>
      <AdBanner size="step" screen="step" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 230,
  },
});

export default StepBannerAd;
