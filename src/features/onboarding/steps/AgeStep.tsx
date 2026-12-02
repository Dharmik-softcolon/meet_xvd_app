import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../theme/useTheme';
import { spacing } from '../../../theme';

interface Props {
  selectedAge: string | null;
  onSelect: (age: string) => void;
}

const AGE_RANGES = ['13-17', '18-24', '25-34', '35-44', '45+'];

const AgeStep = ({ selectedAge, onSelect }: Props) => {
  const { colors: theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>What is your age?</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        This helps us personalize your experience.
      </Text>

      <View style={styles.list}>
        {AGE_RANGES.map((age) => {
          const isSelected = selectedAge === age;
          return (
            <TouchableOpacity
              key={age}
              style={[
                styles.option,
                { backgroundColor: theme.surface, borderColor: isSelected ? theme.primary : theme.border },
              ]}
              onPress={() => onSelect(age)}>
              <Text style={[styles.optionText, { color: theme.text, fontWeight: isSelected ? '700' : '400' }]}>
                {age}
              </Text>
              <View style={[styles.radio, { borderColor: isSelected ? theme.primary : theme.border }]}>
                {isSelected && <View style={[styles.radioInner, { backgroundColor: theme.primary }]} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: spacing.xl,
  },
  list: {
    gap: spacing.md,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 2,
  },
  optionText: {
    fontSize: 18,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});

export default AgeStep;
