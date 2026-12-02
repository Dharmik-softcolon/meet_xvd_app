import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Text,
} from 'react-native';
import Svg, {
  Path,
  Circle,
  G,
  Text as SvgText,
  Line,
  Defs,
  RadialGradient,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { spacing } from '../theme';
import { useTheme } from '../theme/useTheme';

const { width } = Dimensions.get('window');
const WHEEL_SIZE = width * 0.68;
const CENTER = WHEEL_SIZE / 2;
const OUTER_RADIUS = WHEEL_SIZE / 2;
const RING_WIDTH = 18;
const INNER_RADIUS = OUTER_RADIUS - RING_WIDTH;
const SEGMENT_RADIUS = INNER_RADIUS - 3;
const NUM_LIGHTS = 24;
const LIGHT_RADIUS = OUTER_RADIUS - RING_WIDTH / 2;

const rewards = [0, 10, 20, 40, 80, 100, 150, 50];
const NUM_SEGMENTS = rewards.length;
const ANGLE_PER_SEGMENT = 360 / NUM_SEGMENTS;

// Premium colors
const DARK_SEGMENT = '#1B1B2F';
const LIGHT_SEGMENT = '#E8DCC8';
const GOLD = '#D4A017';
const GOLD_LIGHT = '#F5D76E';
const GOLD_DARK = '#8B6914';
const GOLD_SHINE = '#FFF8DC';

const degToRad = (deg: number) => (deg * Math.PI) / 180;

const getPoint = (cx: number, cy: number, r: number, angleDeg: number) => {
  const rad = degToRad(angleDeg - 90);
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
};

const createSegmentPath = (index: number, radius: number) => {
  const startAngle = index * ANGLE_PER_SEGMENT;
  const endAngle = (index + 1) * ANGLE_PER_SEGMENT;
  const start = getPoint(CENTER, CENTER, radius, startAngle);
  const end = getPoint(CENTER, CENTER, radius, endAngle);
  const largeArc = ANGLE_PER_SEGMENT > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
};

const SpinWheel = ({ onFinish }: { onFinish: (reward: number) => void }) => {
  const rotation = useSharedValue(0);
  const [spinning, setSpinning] = useState(false);
  const { colors: theme, isDarkMode } = useTheme();
  const buttonScale = useSharedValue(1);

  // Button pulse when not spinning
  useEffect(() => {
    if (!spinning) {
      buttonScale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 800 }),
          withTiming(1, { duration: 800 }),
        ),
        -1,
        false,
      );
    } else {
      buttonScale.value = withTiming(1, { duration: 200 });
    }
  }, [spinning]);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);

    // 10-14 full spins + random landing position
    const fullSpins = 3600 + Math.random() * 1440;
    const landingAngle = Math.random() * 360;
    const finalRotation = rotation.value + fullSpins + landingAngle;

    rotation.value = withTiming(
      finalRotation,
      {
        duration: 7500,
        easing: Easing.bezier(0.0, 0.35, 0.05, 1.0),
      },
      finished => {
        if (finished) {
          runOnJS(calculateReward)(finalRotation);
        }
      },
    );
  };

  const calculateReward = (finalRotationValue: number) => {
    const normalizedRotation = ((finalRotationValue % 360) + 360) % 360;
    const winningIndex =
      Math.floor((360 - normalizedRotation) / ANGLE_PER_SEGMENT) %
      NUM_SEGMENTS;
    onFinish(rewards[winningIndex]);
    setSpinning(false);
  };

  const wheelStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const buttonAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const textColors = rewards.map((_, i) =>
    i % 2 === 0 ? '#FFFFFF' : '#1B1B2F',
  );

  return (
    <View style={styles.outerContainer}>
      {/* Wheel Area with enough room for glow + pointer */}
      <View style={styles.wheelArea}>
        {/* Glow behind wheel */}
        <View
          style={[
            styles.glowLayer,
            {
              shadowColor: isDarkMode ? '#6366F1' : GOLD,
            },
          ]}
        />

        {/* Fixed Pointer at top */}
        <View style={styles.pointerContainer}>
          <View style={styles.pointerShadow}>
            <View style={styles.pointerBase}>
              <View style={styles.pointerTriangle} />
            </View>
          </View>
        </View>

        {/* Rotating Wheel */}
        <Animated.View style={[styles.wheelWrapper, wheelStyle]}>
          <Svg width={WHEEL_SIZE} height={WHEEL_SIZE}>
            <Defs>
              {/* Gold ring gradient */}
              <LinearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor={GOLD_SHINE} />
                <Stop offset="25%" stopColor={GOLD_LIGHT} />
                <Stop offset="50%" stopColor={GOLD} />
                <Stop offset="75%" stopColor={GOLD_DARK} />
                <Stop offset="100%" stopColor={GOLD_LIGHT} />
              </LinearGradient>

              {/* Center hub gradient */}
              <RadialGradient id="hubGrad" cx="50%" cy="40%" r="50%">
                <Stop offset="0%" stopColor={GOLD_SHINE} />
                <Stop offset="40%" stopColor={GOLD_LIGHT} />
                <Stop offset="80%" stopColor={GOLD} />
                <Stop offset="100%" stopColor={GOLD_DARK} />
              </RadialGradient>

              {/* Center highlight */}
              <RadialGradient id="hubHighlight" cx="40%" cy="35%" r="50%">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
                <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </RadialGradient>

              {/* Dark segment gradient */}
              <RadialGradient id="darkSegGrad" cx="50%" cy="50%" r="60%">
                <Stop offset="0%" stopColor="#2A2A4A" />
                <Stop offset="100%" stopColor="#0F0F1F" />
              </RadialGradient>

              {/* Light segment gradient */}
              <RadialGradient id="lightSegGrad" cx="50%" cy="50%" r="60%">
                <Stop offset="0%" stopColor="#F5EDE0" />
                <Stop offset="100%" stopColor="#D4C8B5" />
              </RadialGradient>
            </Defs>

            {/* === OUTER GOLD RING === */}
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={OUTER_RADIUS - 1}
              fill="none"
              stroke="rgba(0,0,0,0.3)"
              strokeWidth={RING_WIDTH + 4}
            />
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={OUTER_RADIUS - 1}
              fill="none"
              stroke="url(#ringGrad)"
              strokeWidth={RING_WIDTH}
            />
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={INNER_RADIUS}
              fill="none"
              stroke={GOLD_DARK}
              strokeWidth={2}
            />
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={OUTER_RADIUS - 1}
              fill="none"
              stroke={GOLD_DARK}
              strokeWidth={1}
            />

            {/* === PIE SEGMENTS === */}
            {rewards.map((_, i) => (
              <Path
                key={`seg-${i}`}
                d={createSegmentPath(i, SEGMENT_RADIUS)}
                fill={
                  i % 2 === 0 ? 'url(#darkSegGrad)' : 'url(#lightSegGrad)'
                }
              />
            ))}

            {/* === SEGMENT DIVIDER LINES === */}
            {rewards.map((_, i) => {
              const angle = i * ANGLE_PER_SEGMENT;
              const innerPt = getPoint(CENTER, CENTER, 30, angle);
              const outerPt = getPoint(
                CENTER,
                CENTER,
                SEGMENT_RADIUS,
                angle,
              );
              return (
                <Line
                  key={`divider-${i}`}
                  x1={innerPt.x}
                  y1={innerPt.y}
                  x2={outerPt.x}
                  y2={outerPt.y}
                  stroke={GOLD}
                  strokeWidth={1.5}
                  opacity={0.5}
                />
              );
            })}

            {/* === LIGHT DOTS ON RING === */}
            {Array.from({ length: NUM_LIGHTS }).map((_, i) => {
              const angle = (i * 360) / NUM_LIGHTS;
              const pt = getPoint(CENTER, CENTER, LIGHT_RADIUS, angle);
              const isEven = i % 2 === 0;
              return (
                <G key={`light-group-${i}`}>
                  <Circle
                    cx={pt.x}
                    cy={pt.y}
                    r={4}
                    fill={isEven ? GOLD_SHINE : GOLD_LIGHT}
                    opacity={isEven ? 0.3 : 0.15}
                  />
                  <Circle
                    cx={pt.x}
                    cy={pt.y}
                    r={2.5}
                    fill={isEven ? GOLD_SHINE : GOLD_LIGHT}
                    opacity={isEven ? 1 : 0.5}
                  />
                  <Circle
                    cx={pt.x}
                    cy={pt.y}
                    r={1}
                    fill="#FFFFFF"
                    opacity={isEven ? 0.9 : 0.4}
                  />
                </G>
              );
            })}

            {/* === TEXT LABELS === */}
            {rewards.map((reward, i) => {
              const midAngle =
                i * ANGLE_PER_SEGMENT + ANGLE_PER_SEGMENT / 2;

              return (
                <G
                  key={`text-group-${i}`}
                  rotation={midAngle}
                  origin={`${CENTER}, ${CENTER}`}>
                  <SvgText
                    x={CENTER}
                    y={CENTER - SEGMENT_RADIUS * 0.75}
                    textAnchor="middle"
                    fontSize={8}
                    fontWeight="700"
                    fill={textColors[i]}
                    opacity={0.7}
                    letterSpacing={1}>
                    RBX
                  </SvgText>
                  <SvgText
                    x={CENTER}
                    y={CENTER - SEGMENT_RADIUS * 0.5}
                    textAnchor="middle"
                    fontSize={15}
                    fontWeight="900"
                    fill={textColors[i]}>
                    {reward}
                  </SvgText>
                </G>
              );
            })}

            {/* === CENTER HUB === */}
            <Circle
              cx={CENTER}
              cy={CENTER + 2}
              r={28}
              fill="rgba(0,0,0,0.4)"
            />
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={28}
              fill="url(#hubGrad)"
              stroke={GOLD_DARK}
              strokeWidth={2.5}
            />
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={19}
              fill={GOLD}
              stroke={GOLD_DARK}
              strokeWidth={1.5}
            />
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={19}
              fill="url(#hubHighlight)"
            />
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={8}
              fill={GOLD_LIGHT}
              stroke={GOLD_DARK}
              strokeWidth={1}
            />
            <Circle
              cx={CENTER - 2}
              cy={CENTER - 2}
              r={3}
              fill="#FFFFFF"
              opacity={0.5}
            />
          </Svg>
        </Animated.View>
      </View>

      {/* Spin Button */}
      <Animated.View style={[styles.buttonWrapper, buttonAnimStyle]}>
        <TouchableOpacity
          style={[styles.spinButton, spinning && styles.spinButtonDisabled]}
          onPress={spin}
          disabled={spinning}
          activeOpacity={0.85}>
          <View style={styles.spinBtnInner}>
            {spinning ? (
              <>
                <Text style={styles.spinBtnEmoji}>🎰</Text>
                <Text style={[styles.buttonText, styles.buttonTextSpinning]}>
                  SPINNING...
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.spinBtnEmoji}>🎰</Text>
                <Text style={styles.buttonText}>SPIN TO WIN</Text>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  // This wrapper gives the wheel breathing room on all sides
  wheelArea: {
    width: WHEEL_SIZE + 50,
    height: WHEEL_SIZE + 50,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  // Glow
  glowLayer: {
    position: 'absolute',
    width: WHEEL_SIZE + 30,
    height: WHEEL_SIZE + 30,
    borderRadius: (WHEEL_SIZE + 30) / 2,
    elevation: 25,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 35,
    backgroundColor: 'transparent',
  },
  // Wheel
  wheelWrapper: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: WHEEL_SIZE / 2,
    overflow: 'hidden',
    elevation: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
  },
  // Pointer
  pointerContainer: {
    position: 'absolute',
    top: 0,
    zIndex: 30,
    alignItems: 'center',
  },
  pointerShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 20,
  },
  pointerBase: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: GOLD,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: GOLD_DARK,
  },
  pointerTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderTopWidth: 18,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#E53E3E',
    marginTop: 4,
  },
  // Button
  buttonWrapper: {
    marginTop: spacing.lg,
  },
  spinButton: {
    paddingHorizontal: 44,
    paddingVertical: 16,
    borderRadius: 30,
    elevation: 12,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    backgroundColor: GOLD,
    borderWidth: 2,
    borderColor: GOLD_DARK,
  },
  spinButtonDisabled: {
    backgroundColor: '#4A5568',
    shadowColor: '#000',
    borderColor: '#2D3748',
    shadowOpacity: 0.2,
  },
  spinBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  spinBtnEmoji: {
    fontSize: 20,
  },
  buttonText: {
    color: '#1B1B2F',
    fontWeight: '900',
    fontSize: 17,
    letterSpacing: 2,
  },
  buttonTextSpinning: {
    color: '#FFFFFF',
    letterSpacing: 1,
  },
});

export default SpinWheel;