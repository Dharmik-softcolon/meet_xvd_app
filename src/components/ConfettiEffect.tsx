import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  withSequence,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');
const NUM_PIECES = 50;

const SHAPES = ['square', 'rectangle', 'circle', 'strip'] as const;

const CONFETTI_COLORS = [
  '#FFD700', // Gold
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1', // Blue
  '#96CEB4', // Green
  '#FFEAA7', // Yellow
  '#DDA0DD', // Plum
  '#98D8C8', // Mint
  '#F7DC6F', // Light Gold
  '#BB8FCE', // Purple
  '#FF69B4', // Pink
  '#FFA500', // Orange
  '#7FDBFF', // Sky
  '#2ECC71', // Emerald
  '#E74C3C', // Crimson
];

const ConfettiPiece = ({ index }: { index: number }) => {
  const translateY = useSharedValue(-30);
  const translateX = useSharedValue(Math.random() * width);
  const rotate = useSharedValue(0);
  const rotateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0);

  const color =
    CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  const size = 6 + Math.random() * 8;

  const shapeStyle = (() => {
    switch (shape) {
      case 'rectangle':
        return { width: size * 1.8, height: size * 0.7, borderRadius: 2 };
      case 'circle':
        return {
          width: size,
          height: size,
          borderRadius: size / 2,
        };
      case 'strip':
        return { width: size * 0.4, height: size * 2.2, borderRadius: 2 };
      case 'square':
      default:
        return { width: size, height: size, borderRadius: 2 };
    }
  })();

  useEffect(() => {
    const duration = 2500 + Math.random() * 2500;
    const delay = Math.random() * 800;
    const swayAmount = (Math.random() - 0.5) * 250;

    // Pop in
    scale.value = withDelay(
      delay,
      withSequence(
        withTiming(1.3, { duration: 100 }),
        withTiming(1, { duration: 150 }),
      ),
    );

    // Fall down with slight curve
    translateY.value = withDelay(
      delay,
      withTiming(height + 50, {
        duration,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
    );

    // Horizontal sway
    translateX.value = withDelay(
      delay,
      withTiming(translateX.value + swayAmount, {
        duration,
        easing: Easing.bezier(0.4, 0, 0.6, 1),
      }),
    );

    // Z-axis spin
    rotate.value = withDelay(
      delay,
      withTiming(720 + Math.random() * 720, {
        duration,
      }),
    );

    // 3D flip effect
    rotateX.value = withDelay(
      delay,
      withTiming(360 + Math.random() * 360, {
        duration: duration * 0.8,
      }),
    );

    // Fade out near end
    opacity.value = withDelay(
      delay + duration - 600,
      withTiming(0, { duration: 600 }),
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { rotate: `${rotate.value}deg` },
      { rotateX: `${rotateX.value}deg` },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.piece,
        { backgroundColor: color },
        shapeStyle,
        animatedStyle,
      ]}
    />
  );
};

const ConfettiEffect = () => {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: NUM_PIECES }).map((_, i) => (
        <ConfettiPiece key={i} index={i} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    top: 0,
  },
});

export default ConfettiEffect;