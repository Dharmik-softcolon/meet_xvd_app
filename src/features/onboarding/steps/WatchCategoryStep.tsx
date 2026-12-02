import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';


interface Props {
  selectedCategories: string[];
  onSelect: (categories: string[]) => void;
}

const CATEGORIES = [
  { id: 'disney', name: 'Disney Hotstar', icon: 'download-circle', iconColor: '#1F51C6' },
  { id: 'jio', name: 'Jio Cinema', icon: 'play-circle', iconColor: '#E6007E' },
  { id: 'sonyliv', name: 'Sony Liv', icon: 'television-play', iconColor: '#281358' },
  { id: 'appletv', name: 'Apple TV+', icon: 'apple', iconColor: '#000000' },
  { id: 'netflix', name: 'Netflix', icon: 'netflix', iconColor: '#E50914' },
  { id: 'sonysab', name: 'Sony SAB', icon: 'television-classic', iconColor: '#FF6B00' },
];

const WatchCategoryStep = ({ selectedCategories, onSelect }: Props) => {
  const { colors: theme } = useTheme();

  // Treat as single select for radio button behavior
  const selectedId = selectedCategories[0] || null;

  const handleSelect = (id: string) => {
    onSelect([id]);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>Select Watch Category</Text>
      
      

      <ScrollView contentContainerStyle={styles.list}>
        {CATEGORIES.map((cat) => {
          const isSelected = selectedId === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.8}
              style={[
                styles.row,
                { 
                  backgroundColor: isSelected ? theme.primary + '11' : theme.surface,
                  borderTopWidth: 1,
                  borderBottomWidth: 1,
                  borderColor: isSelected ? theme.primary : 'transparent',
                  borderBottomColor: isSelected ? theme.primary : theme.border,
                },
              ]}
              onPress={() => handleSelect(cat.id)}>
              <View style={styles.leftContent}>
                <Icon name={cat.icon} size={32} color={cat.iconColor} style={styles.brandIcon} />
                <Text style={[
                  styles.rowText, 
                  { color: theme.text, fontWeight: '700' }
                ]}>
                  {cat.name}
                </Text>
              </View>
              
              <View style={[
                styles.radioOuter, 
                { borderColor: isSelected ? theme.primary : theme.textSecondary }
              ]}>
                {isSelected && <View style={[styles.radioInner, { backgroundColor: theme.primary }]} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  list: {
    paddingBottom: spacing.xxl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: spacing.sm,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  brandIcon: {
    width: 32,
    textAlign: 'center',
  },
  rowText: {
    fontSize: 16,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});

export default WatchCategoryStep;
