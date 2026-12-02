import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ListRenderItem,
} from 'react-native';
import Animated, { FadeInUp, FadeInRight } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';
import { LANGUAGES, type Language } from '../data/languages';
import { COUNTRIES } from '../data/countries';


interface LanguageStepProps {
  selectedCountry: string | null;
  selectedLanguage: string | null;
  onSelect: (languageName: string) => void;
}

const ITEM_HEIGHT = 72;

const LanguageStep = ({
  selectedCountry,
  selectedLanguage,
  onSelect,
}: LanguageStepProps) => {
  const { colors: theme } = useTheme();

  // Derive suggested languages from selected country
  const suggestedNames = useMemo(() => {
    if (!selectedCountry) return [];
    const country = COUNTRIES.find(c => c.name === selectedCountry);
    return country ? country.languages : [];
  }, [selectedCountry]);

  const suggested = useMemo(
    () => LANGUAGES.filter(l => suggestedNames.includes(l.name)),
    [suggestedNames],
  );

  const others = useMemo(
    () => LANGUAGES.filter(l => !suggestedNames.includes(l.name)),
    [suggestedNames],
  );

  // Combine: suggested first, then rest
  const data = useMemo(
    () => [
      ...(suggested.length > 0
        ? [{ type: 'header' as const, label: '⭐ Suggested for you' }]
        : []),
      ...suggested.map(l => ({ type: 'item' as const, lang: l })),
      ...(others.length > 0
        ? [{ type: 'header' as const, label: 'All Languages' }]
        : []),
      ...others.map(l => ({ type: 'item' as const, lang: l })),
    ],
    [suggested, others],
  );

  type DataItem =
    | { type: 'header'; label: string }
    | { type: 'item'; lang: Language };

  const renderItem: ListRenderItem<DataItem> = useCallback(
    ({ item, index }) => {
      if (item.type === 'header') {
        return (
          <Text
            style={[
              styles.sectionHeader,
              {
                color: theme.textSecondary,
                borderBottomColor: theme.border,
              },
            ]}>
            {item.label}
          </Text>
        );
      }

      const { lang } = item;
      const isSelected = selectedLanguage === lang.name;
      return (
        <Animated.View entering={FadeInRight.delay(index * 15).duration(300)}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => onSelect(lang.name)}
            style={[
              styles.langItem,
              {
                backgroundColor: isSelected
                  ? theme.primary + '18'
                  : theme.surface,
                borderColor: isSelected ? theme.primary : theme.border,
              },
            ]}>
            <Icon name="translate" size={20} color={isSelected ? theme.primary : theme.textSecondary} />
            <View style={styles.langText}>
              <Text
                style={[
                  styles.langName,
                  { color: isSelected ? theme.primary : theme.text },
                ]}>
                {lang.name}
              </Text>
              <Text
                style={[styles.nativeName, { color: theme.textSecondary }]}>
                {lang.nativeName}
              </Text>
            </View>
            {isSelected && (
              <View
                style={[
                  styles.checkBadge,
                  { backgroundColor: theme.primary },
                ]}>
                <Icon name="check" size={12} color="#FFF" />
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>
      );
    },
    [selectedLanguage, onSelect, theme],
  );

  const keyExtractor = useCallback(
    (item: DataItem, index: number) =>
      item.type === 'header' ? `header-${index}` : item.lang.code,
    [],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<DataItem> | null | undefined, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    [],
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View
        entering={FadeInUp.duration(500)}
        style={styles.headerContainer}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: theme.primary + '18' },
          ]}>
          <Icon name="translate" size={36} color={theme.primary} />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>
          Choose your language
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          We'll use this to show content in your language
        </Text>
      </Animated.View>

      {/* Language List */}
      <Animated.View
        entering={FadeInUp.delay(120).duration(500)}
        style={styles.listContainer}>
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        />
      </Animated.View>

      
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  headerEmoji: {
    fontSize: 36,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    paddingBottom: spacing.xl,
    gap: 6,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
    borderBottomWidth: 1,
    marginBottom: 4,
  },
  langItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: ITEM_HEIGHT,
    paddingHorizontal: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  flag: {
    fontSize: 26,
  },
  langText: {
    flex: 1,
    gap: 2,
  },
  langName: {
    fontSize: 15,
    fontWeight: '600',
  },
  nativeName: {
    fontSize: 13,
    fontWeight: '400',
  },
  checkBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default LanguageStep;
