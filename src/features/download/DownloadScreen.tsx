import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, typography } from '../../theme';
import { useTheme } from '../../theme/useTheme';
import AdBanner from '../../components/AdBanner';

const INSTRUCTIONS = [
  '1. Access the website',
  '2. Play Videos',
  '3. Click the button to download the videos',
];

const DownloadScreen = () => {
  const navigation = useNavigation<any>();
  const { colors: theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [url, setUrl] = useState('');

  const handleDownload = () => {
    Alert.alert('Invalid URL', 'Please paste a valid video link.');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Download</Text>
          <TouchableOpacity onPress={() => navigation.navigate('DownloadHistory')}>
            <Icon name="history" size={26} color={theme.text} />
          </TouchableOpacity>
        </View>

        {/* URL Input */}
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.inputBg,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          placeholder="Paste or enter link here"
          placeholderTextColor={theme.textSecondary}
          value={url}
          onChangeText={setUrl}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Download Button */}
        <TouchableOpacity
          style={[styles.downloadBtn, { backgroundColor: theme.primary }]}
          onPress={handleDownload}
          activeOpacity={0.85}
        >
          <Text style={styles.downloadBtnText}>DOWNLOAD</Text>
        </TouchableOpacity>

        {/* Instructions */}
        <View
          style={[
            styles.instructions,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.instructionsTitle, { color: theme.text }]}>
            How to download?
          </Text>
          {INSTRUCTIONS.map((step, i) => (
            <Text
              key={i}
              style={[styles.instructionStep, { color: theme.textSecondary }]}
            >
              {step}
            </Text>
          ))}
        </View>
        <AdBanner screen="download" />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: spacing.md,
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    fontSize: 26,
  },
  input: {
    minHeight: 120,
    borderRadius: 16,
    padding: spacing.md,
    fontSize: 15,
    textAlignVertical: 'top',
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  downloadBtn: {
    paddingVertical: spacing.md + 2,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: spacing.xl,
    elevation: 3,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  downloadBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  instructions: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  instructionStep: {
    fontSize: 14,
    lineHeight: 22,
  },
});

export default DownloadScreen;
