import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ListRenderItem,
} from 'react-native';
import Animated, { FadeInUp, FadeInRight } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';
import { COUNTRIES, type Country } from '../data/countries';


interface CountryStepProps {
  selectedCountry: string | null;
  onSelect: (countryName: string) => void;
}

const ITEM_HEIGHT = 64;

const CountryStep = ({ selectedCountry, onSelect }: CountryStepProps) => {
  const { colors: theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(c => c.name.toLowerCase().includes(q));
  }, [searchQuery]);

  const getItemLayout = useCallback(
    (_: ArrayLike<Country> | null | undefined, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    [],
  );

  const renderItem: ListRenderItem<Country> = useCallback(
    ({ item, index }) => {
      const isSelected = selectedCountry === item.name;
      return (
        <Animated.View entering={FadeInRight.delay(index * 20).duration(300)}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => onSelect(item.name)}
            style={[
              styles.countryItem,
              {
                backgroundColor: isSelected
                  ? theme.primary + '18'
                  : theme.surface,
                borderColor: isSelected ? theme.primary : theme.border,
              },
            ]}>
            <Icon name="map-marker-outline" size={20} color={isSelected ? theme.primary : theme.textSecondary} />
            <Text
              style={[
                styles.countryName,
                { color: isSelected ? theme.primary : theme.text },
              ]}>
              {item.name}
            </Text>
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
    [selectedCountry, onSelect, theme],
  );

  const keyExtractor = useCallback((item: Country) => item.code, []);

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
          <Icon name="earth" size={36} color={theme.primary} />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>
          Where are you from?
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Select your country to personalize your experience
        </Text>
      </Animated.View>

      {/* Search Bar */}
      <Animated.View
        entering={FadeInUp.delay(100).duration(500)}
        style={[
          styles.searchBar,
          { backgroundColor: theme.inputBg, borderColor: theme.border },
        ]}>
        <Icon name="magnify" size={20} color={theme.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search country..."
          placeholderTextColor={theme.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Icon name="close-circle" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Country List */}
      <Animated.View
        entering={FadeInUp.delay(150).duration(500)}
        style={styles.listContainer}>
        <FlatList
          data={filtered}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          getItemLayout={getItemLayout}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="file-search-outline" size={40} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No country found
              </Text>
            </View>
          }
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    padding: 0,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    paddingBottom: spacing.xl,
    gap: 8,
  },
  countryItem: {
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
  countryName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  checkBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: spacing.xxl,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '500',
  },
});

export default CountryStep;
