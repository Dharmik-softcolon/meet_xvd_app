import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withDelay 
} from 'react-native-reanimated';
import { spacing, typography } from '../theme';
import { useTheme } from '../theme/useTheme';

const { width } = Dimensions.get('window');

const ActivityChart = () => {
  const { colors: theme } = useTheme();
  const data = [45, 80, 55, 95, 70, 60, 85];
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const maxVal = Math.max(...data);

  const Bar = ({ height, index }: { height: number; index: number }) => {
    const barHeight = useSharedValue(0);
    const isPeak = height === maxVal;

    React.useEffect(() => {
      barHeight.value = withDelay(index * 100, withSpring(height));
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
      height: `${barHeight.value}%` as any,
    }));

    return (
      <View style={styles.barWrapper}>
        <View style={[styles.barBackground, { backgroundColor: theme.background }, isPeak && { backgroundColor: theme.primary + '10' }]}>
          <Animated.View 
            style={[
              styles.barForeground, 
              { backgroundColor: theme.primary }, 
              animatedStyle, 
              isPeak && { 
                backgroundColor: theme.accent,
                shadowColor: theme.accent,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.5,
                shadowRadius: 10,
                elevation: 8,
              }
            ]} 
          />
        </View>
        <Text style={[styles.dayText, { color: theme.textSecondary }, isPeak && { color: theme.primary, fontWeight: '800' }]}>{days[index]}</Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Activity Trends</Text>
        <View style={[styles.badge, { backgroundColor: theme.success + '15' }]}>
          <Text style={[styles.badgeText, { color: theme.success }]}>+12%</Text>
        </View>
      </View>
      
      <View style={styles.chartArea}>
        {data.map((h, i) => (
          <Bar key={i} height={h} index={i} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    padding: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h3,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  chartArea: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },
  barWrapper: {
    alignItems: 'center',
    flex: 1,
  },
  barBackground: {
    width: 12,
    height: '100%',
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barForeground: {
    width: '100%',
    borderRadius: 10,
  },
  dayText: {
    marginTop: 8,
    fontSize: 10,
    fontWeight: '600',
  },
});

export default ActivityChart;
