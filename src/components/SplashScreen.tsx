import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  StatusBar,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  withRepeat,
  Easing,
  interpolate,
  FadeOut,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Stop,
  RadialGradient,
  Rect,
} from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useStore } from '../store/useStore';

const { width, height } = Dimensions.get('window');

// Theme configurations
const THEMES = {
  light: {
    background: '#F3F6FB',
    backgroundSecondary: '#E0F2FE',
    primary: '#0284C7',
    primaryLight: '#38BDF8',
    primaryDark: '#0369A1',
    secondary: '#06B6D4',
    accent: '#10B981',
    text: '#0F172A',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    surface: '#FFFFFF',
    progressBg: '#E2E8F0',
    gradientStart: '#0284C7',
    gradientEnd: '#06B6D4',
  },
  dark: {
    background: '#0B1120',
    backgroundSecondary: '#131C31',
    primary: '#38BDF8',
    primaryLight: '#7DD3FC',
    primaryDark: '#0284C7',
    secondary: '#22D3EE',
    accent: '#34D399',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    surface: '#131C31',
    progressBg: '#1E293B',
    gradientStart: '#0EA5E9',
    gradientEnd: '#22D3EE',
  },
};

// Loading messages that rotate
const LOADING_MESSAGES = [
  'Initializing...',
  'Loading video engine...',
  'Almost ready...',
  'Setting up Privet Video Downloder...',
];

// Animated SVG Background Component
const AnimatedSvg = Animated.createAnimatedComponent(Svg);

// Floating Orb Component
const FloatingOrb = ({
  size,
  color,
  initialX,
  initialY,
  delay,
  duration,
}: {
  size: number;
  color: string;
  initialX: number;
  initialY: number;
  delay: number;
  duration: number;
}) => {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 800 }));

    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-20, { duration: duration, easing: Easing.inOut(Easing.ease) }),
          withTiming(20, { duration: duration, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    translateX.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(15, { duration: duration * 1.3, easing: Easing.inOut(Easing.ease) }),
          withTiming(-15, { duration: duration * 1.3, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1.1, { duration: duration * 0.8 }),
          withTiming(0.9, { duration: duration * 0.8 })
        ),
        -1,
        true
      )
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: initialX,
          top: initialY,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        animStyle,
      ]}
    />
  );
};

// Pulse Ring Component
const PulseRing = ({ delay, color }: { delay: number; color: string }) => {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0.6);

  useEffect(() => {
    scale.value = withDelay(
      delay,
      withRepeat(
        withTiming(1.8, { duration: 2000, easing: Easing.out(Easing.ease) }),
        -1,
        false
      )
    );
    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(0, { duration: 2000, easing: Easing.out(Easing.ease) }),
        -1,
        false
      )
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.pulseRing,
        { borderColor: color },
        animStyle,
      ]}
    />
  );
};

interface SplashScreenProps {
  onFinish?: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const isDarkMode = useStore(state => state.isDarkMode);
  const theme = isDarkMode ? THEMES.dark : THEMES.light;

  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [messageIndex, setMessageIndex] = useState(0);

  // Animation values
  const backgroundOpacity = useSharedValue(0);
  const logoContainerScale = useSharedValue(0);
  const logoScale = useSharedValue(0.5);
  const logoRotate = useSharedValue(-20);
  const logoOpacity = useSharedValue(0);
  const glowIntensity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(30);
  const subtitleOpacity = useSharedValue(0);
  const progressContainerOpacity = useSharedValue(0);
  const progressWidth = useSharedValue(0);
  const progressGlow = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);
  const footerOpacity = useSharedValue(0);
  const shimmerPosition = useSharedValue(-100);

  // Rotate loading messages
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => {
        const newIndex = (prev + 1) % LOADING_MESSAGES.length;
        setLoadingMessage(LOADING_MESSAGES[newIndex]);
        return newIndex;
      });
    }, 800);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Stage 1: Background fade in
    backgroundOpacity.value = withTiming(1, { duration: 600 });

    // Stage 2: Logo container entrance
    logoContainerScale.value = withDelay(
      200,
      withSpring(1, { damping: 12, stiffness: 90 })
    );

    // Stage 3: Logo entrance with bounce
    logoOpacity.value = withDelay(400, withTiming(1, { duration: 400 }));
    logoScale.value = withDelay(
      400,
      withSequence(
        withSpring(1.15, { damping: 6, stiffness: 100 }),
        withSpring(1, { damping: 10, stiffness: 100 })
      )
    );
    logoRotate.value = withDelay(
      400,
      withSpring(0, { damping: 8, stiffness: 80 })
    );

    // Stage 4: Glow effect
    glowIntensity.value = withDelay(
      600,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.4, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    // Stage 5: Title entrance
    titleOpacity.value = withDelay(700, withTiming(1, { duration: 500 }));
    titleTranslateY.value = withDelay(
      700,
      withSpring(0, { damping: 14, stiffness: 100 })
    );

    // Stage 6: Subtitle entrance
    subtitleOpacity.value = withDelay(900, withTiming(1, { duration: 400 }));

    // Stage 7: Progress bar entrance
    progressContainerOpacity.value = withDelay(
      1000,
      withTiming(1, { duration: 400 })
    );

    // Stage 8: Progress bar fill
    progressWidth.value = withDelay(
      1200,
      withTiming(100, {
        duration: 2000,
        easing: Easing.bezier(0.4, 0.0, 0.2, 1),
      })
    );

    // Progress glow
    progressGlow.value = withDelay(
      1200,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 600 }),
          withTiming(0.3, { duration: 600 })
        ),
        -1,
        true
      )
    );

    // Shimmer effect
    shimmerPosition.value = withDelay(
      1300,
      withRepeat(
        withTiming(width * 0.7, { duration: 1500, easing: Easing.linear }),
        -1,
        false
      )
    );

    // Stage 9: Tagline entrance
    taglineOpacity.value = withDelay(1100, withTiming(1, { duration: 500 }));

    // Stage 10: Footer entrance
    footerOpacity.value = withDelay(1300, withTiming(1, { duration: 400 }));
  }, []);

  // Animated Styles
  const backgroundStyle = useAnimatedStyle(() => ({
    opacity: backgroundOpacity.value,
  }));

  const logoContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoContainerScale.value }],
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoRotate.value}deg` },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glowIntensity.value, [0, 1], [0.2, 0.8]),
    transform: [
      { scale: interpolate(glowIntensity.value, [0, 1], [0.9, 1.15]) },
    ],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
  }));

  const progressContainerStyle = useAnimatedStyle(() => ({
    opacity: progressContainerOpacity.value,
  }));

  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  const progressGlowStyle = useAnimatedStyle(() => ({
    opacity: progressGlow.value,
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerPosition.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  const footerStyle = useAnimatedStyle(() => ({
    opacity: footerOpacity.value,
  }));

  // Floating orbs configuration
  const orbs = [
    { size: 80, color: theme.primary + '15', x: -20, y: height * 0.15, delay: 0, duration: 3000 },
    { size: 120, color: theme.secondary + '10', x: width - 60, y: height * 0.1, delay: 300, duration: 3500 },
    { size: 60, color: theme.primary + '12', x: width * 0.7, y: height * 0.7, delay: 600, duration: 2800 },
    { size: 100, color: theme.secondary + '08', x: -30, y: height * 0.65, delay: 900, duration: 3200 },
    { size: 50, color: theme.accent + '15', x: width * 0.5, y: height * 0.85, delay: 400, duration: 2600 },
    { size: 70, color: theme.primary + '10', x: width * 0.8, y: height * 0.45, delay: 200, duration: 3100 },
  ];

  return (
    <Animated.View
      style={[styles.container, { backgroundColor: theme.background }]}
      exiting={FadeOut.duration(500)}
    >
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />

      {/* Animated Background */}
      <Animated.View style={[styles.backgroundContainer, backgroundStyle]}>
        {/* Gradient Overlay */}
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="bgGradient" cx="50%" cy="30%" r="70%">
              <Stop offset="0%" stopColor={theme.primary} stopOpacity="0.08" />
              <Stop offset="50%" stopColor={theme.secondary} stopOpacity="0.04" />
              <Stop offset="100%" stopColor={theme.background} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width={width} height={height} fill="url(#bgGradient)" />
        </Svg>

        {/* Floating Orbs */}
        {orbs.map((orb, index) => (
          <FloatingOrb
            key={index}
            size={orb.size}
            color={orb.color}
            initialX={orb.x}
            initialY={orb.y}
            delay={orb.delay}
            duration={orb.duration}
          />
        ))}

        {/* Grid Pattern (subtle) */}
        <View style={styles.gridPattern}>
          {Array.from({ length: 20 }).map((_, i) => (
            <View
              key={`h-${i}`}
              style={[
                styles.gridLineH,
                {
                  top: i * (height / 20),
                  backgroundColor: theme.primary + '03',
                },
              ]}
            />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <View
              key={`v-${i}`}
              style={[
                styles.gridLineV,
                {
                  left: i * (width / 10),
                  backgroundColor: theme.primary + '03',
                },
              ]}
            />
          ))}
        </View>
      </Animated.View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Logo Section */}
        <Animated.View style={[styles.logoSection, logoContainerStyle]}>
          {/* Pulse Rings */}
          <View style={styles.pulseContainer}>
            <PulseRing delay={0} color={theme.primary + '30'} />
            <PulseRing delay={700} color={theme.primary + '20'} />
            <PulseRing delay={1400} color={theme.primary + '10'} />
          </View>

          {/* Glow Effect */}
          <Animated.View style={[styles.logoGlow, glowStyle]}>
            <Svg width={180} height={180}>
              <Defs>
                <RadialGradient id="logoGlow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor={theme.primary} stopOpacity="0.6" />
                  <Stop offset="60%" stopColor={theme.primary} stopOpacity="0.2" />
                  <Stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Circle cx="90" cy="90" r="90" fill="url(#logoGlow)" />
            </Svg>
          </Animated.View>

          {/* Logo Container */}
          <Animated.View style={[styles.logoContainer, logoStyle]}>
            <View
              style={[
                styles.logoWrapper,
                {
                  backgroundColor: theme.surface,
                  shadowColor: theme.primary,
                },
              ]}
            >
              {/* Inner Border Gradient Effect */}
              <View
                style={[
                  styles.logoInnerBorder,
                  { borderColor: theme.primary + '30' },
                ]}
              >
                <Image
                  source={require('../assets/images/logo.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>

              {/* Shine Effect */}
              <View style={styles.logoShine} />
            </View>
          </Animated.View>
        </Animated.View>

        {/* App Title */}
        <Animated.View style={[styles.titleSection, titleStyle]}>
          <Text style={[styles.appName, { color: theme.text }]}>
            Privet Video
            <Text style={{ color: theme.primary }}> Downloder</Text>
          </Text>
        </Animated.View>

        {/* Subtitle */}
        <Animated.View style={subtitleStyle}>
          <View style={[styles.subtitleBadge, { backgroundColor: theme.primary + '10' }]}>
            <View style={[styles.subtitleDot, { backgroundColor: theme.primary }]} />
            <Text style={[styles.subtitle, { color: theme.primary }]}>
              Browse • Download • Play
            </Text>
          </View>
        </Animated.View>

        {/* Progress Section */}
        <Animated.View style={[styles.progressSection, progressContainerStyle]}>
          {/* Progress Bar Container */}
          <View style={[styles.progressOuter, { backgroundColor: theme.progressBg }]}>
            {/* Progress Bar Fill */}
            <Animated.View style={[styles.progressInner, progressBarStyle]}>
              {/* Gradient Fill */}
              <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
                <Defs>
                  <LinearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <Stop offset="0%" stopColor={theme.gradientStart} />
                    <Stop offset="100%" stopColor={theme.gradientEnd} />
                  </LinearGradient>
                </Defs>
                <Rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  fill="url(#progressGradient)"
                  rx="4"
                />
              </Svg>

              {/* Shimmer Effect */}
              <Animated.View style={[styles.shimmer, shimmerStyle]}>
                <View style={styles.shimmerInner} />
              </Animated.View>

              {/* Glow Tip */}
              <Animated.View style={[styles.progressTip, progressGlowStyle]}>
                <View style={[styles.progressTipInner, { backgroundColor: '#FFFFFF' }]} />
              </Animated.View>
            </Animated.View>
          </View>

          {/* Loading Message */}
          <View style={styles.loadingMessageContainer}>
            <Text style={[styles.loadingMessage, { color: theme.textSecondary }]}>
              {loadingMessage}
            </Text>
          </View>
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={[styles.taglineSection, taglineStyle]}>
          <Text style={[styles.tagline, { color: theme.text }]}>
            Download videos from any site!
          </Text>
          <Text style={[styles.taglineDesc, { color: theme.textMuted }]}>
            Browse • Download • Play
          </Text>
        </Animated.View>
      </View>

      {/* Footer */}
      <Animated.View style={[styles.footer, footerStyle]}>
        {/* Feature Icons */}
        <View style={styles.featureIcons}>
          <View style={[styles.featureIcon, { backgroundColor: theme.primary + '15' }]}>
            <Icon name="web" size={18} color={theme.primary} />
          </View>
          <View style={[styles.featureIcon, { backgroundColor: theme.secondary + '15' }]}>
            <Icon name="download-circle-outline" size={18} color={theme.secondary} />
          </View>
          <View style={[styles.featureIcon, { backgroundColor: theme.accent + '15' }]}>
            <Icon name="play-circle-outline" size={18} color={theme.accent} />
          </View>
        </View>

        {/* Version */}
        <Text style={[styles.version, { color: theme.textMuted }]}>
          Version 1.0.0
        </Text>

        {/* Copyright */}
        <Text style={[styles.copyright, { color: theme.textMuted + '80' }]}>
          © 2026 Privet Video Downloder. All rights reserved.
        </Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  gridPattern: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 60,
  },
  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  pulseContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 2,
  },
  logoGlow: {
    position: 'absolute',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrapper: {
    width: 120,
    height: 120,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.3,
    shadowRadius: 25,
    elevation: 15,
    overflow: 'hidden',
  },
  logoInnerBorder: {
    width: 108,
    height: 108,
    borderRadius: 28,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 18,
  },
  logoShine: {
    position: 'absolute',
    top: 8,
    left: 12,
    width: 45,
    height: 25,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    transform: [{ rotate: '-15deg' }],
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 12,
  },
  appName: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  subtitleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 36,
    gap: 8,
  },
  subtitleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  progressSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 32,
  },
  progressOuter: {
    width: width * 0.65,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressInner: {
    height: '100%',
    borderRadius: 4,
    overflow: 'hidden',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 60,
  },
  shimmerInner: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: [{ skewX: '-20deg' }],
  },
  progressTip: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 12,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  progressTipInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginRight: 2,
  },
  loadingMessageContainer: {
    marginTop: 16,
    height: 20,
  },
  loadingMessage: {
    fontSize: 13,
    fontWeight: '500',
  },
  taglineSection: {
    alignItems: 'center',
  },
  tagline: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6,
  },
  taglineDesc: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    alignItems: 'center',
  },
  featureIcons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureEmoji: {
    fontSize: 20,
  },
  version: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  copyright: {
    fontSize: 10,
    fontWeight: '400',
  },
});

export default SplashScreen;