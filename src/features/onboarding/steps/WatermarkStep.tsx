import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

const WatermarkStep = () => {
  const { colors: theme } = useTheme();

  return (
    <View style={styles.container}>
      <Image 
        source={{ uri: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?q=80&w=600&auto=format&fit=crop' }} 
        style={styles.image}
        resizeMode="cover"
      />
      <Text style={[styles.title, { color: theme.text }]}>Watermark-Free Downloads</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Watch native quality videos no watermarks.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 280,
    borderRadius: 20,
    marginBottom: spacing.xxl,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default WatermarkStep;
