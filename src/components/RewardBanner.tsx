import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../theme/useTheme';

interface RewardBannerProps {
  onClaim: () => void;
  onSkip: () => void;
}

const RewardBanner = ({ onClaim, onSkip }: RewardBannerProps) => {
  const { colors: theme, isDarkMode } = useTheme();

  return (
    <View style={[styles.wrapper, { shadowColor: '#FFD700' }]}>
      <View style={styles.container}>
        {/* Dismiss button */}
        <TouchableOpacity style={styles.dismissBtn} onPress={onSkip}>
          <Text style={styles.dismissText}>✕</Text>
        </TouchableOpacity>

        {/* Left icon */}
        <View style={styles.iconWrap}>
          <Text style={styles.icon}>🎁</Text>
        </View>

        {/* Text content */}
        <View style={styles.textWrap}>
          <Text style={styles.title}>Daily Bonus Available!</Text>
          <Text style={styles.subtitle}>Tap to claim your free RBX points</Text>
        </View>

        {/* Claim button */}
        <TouchableOpacity style={styles.claimBtn} onPress={onClaim}>
          <Text style={styles.claimText}>CLAIM</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD700',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: '#FFA500',
    overflow: 'hidden',
  },
  dismissBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  dismissText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7A4F00',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  icon: {
    fontSize: 22,
  },
  textWrap: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: '#7A4F00',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: '#A0610A',
  },
  claimBtn: {
    backgroundColor: '#FF6B00',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 8,
  },
  claimText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});

export default RewardBanner;
