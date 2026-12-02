import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { spacing, typography } from '../../theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface Tip {
  id: string;
  title: string;
  content: string;
  category: string;
}

const ProTipsScreen = () => {
  const { colors: theme } = useTheme();
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, fetch from backend: /api/trends/tips
    setTimeout(() => {
      setTips([
        { id: '1', title: 'High Quality Downloads', content: 'Choose the highest resolution available (1080p or 4K) for a premium offline viewing experience.', category: 'Quality' },
        { id: '2', title: 'Secure Browsing', content: 'Use our built-in secure browser to navigate safely. Avoid clicking on external popups and redirects.', category: 'Security' },
        { id: '3', title: 'Save Storage Space', content: 'If your device storage is running low, try downloading in 480p or 725p to save up to 70% space.', category: 'Storage' },
        { id: '4', title: 'Organize Offline Play', content: 'Use the built-in media player to organize your downloads, play clips, and enjoy ad-free offline entertainment.', category: 'Playback' },
        { id: '5', title: 'Keep App Updated', content: 'Social media links change frequently. Keeping the app updated ensures all download engines work smoothly.', category: 'Updates' },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Icon name="lightbulb-on" size={48} color={theme.accent} />
        <Text style={[styles.title, { color: theme.text }]}>Daily Pro Tips</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Level up your tracking game with expert advice.</Text>
      </View>

      {tips.map((tip, index) => (
        <View key={tip.id} style={[styles.tipCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconWrap, { backgroundColor: theme.accent + '20' }]}>
              <Icon name="star-circle" size={20} color={theme.accent} />
            </View>
            <View style={styles.titleWrap}>
              <Text style={[styles.category, { color: theme.textSecondary }]}>{tip.category}</Text>
              <Text style={[styles.tipTitle, { color: theme.text }]}>{tip.title}</Text>
            </View>
          </View>
          <Text style={[styles.tipContent, { color: theme.textSecondary }]}>{tip.content}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.lg,
  },
  title: {
    ...typography.h2,
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.bodySm,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  tipCard: {
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  titleWrap: {
    flex: 1,
  },
  category: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tipTitle: {
    ...typography.h3,
    marginTop: 2,
    fontSize: 16,
  },
  tipContent: {
    ...typography.body,
    lineHeight: 22,
  },
});

export default ProTipsScreen;
