import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme, fonts } from '../constants/theme';

interface Props {
  gameNumber: number;
  onSubmit: (name: string) => void;
}

export function PlayerNameScreen({ gameNumber, onSubmit }: Props) {
  const [name, setName] = useState('');

  const handleSubmit = () => {
    const trimmed = name.trim() || 'Snake';
    onSubmit(trimmed);
  };

  return (
    <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <View style={styles.content}>
            <Text style={styles.emoji}>🎮</Text>
            <Text style={styles.title}>Welcome, Snake!</Text>
            <Text style={styles.subtitle}>
              Game {gameNumber} of 5 — Enter your snake name for the leaderboard
            </Text>

            <Text style={styles.label}>Snake name</Text>
            <TextInput
              style={styles.input}
              placeholder="Your snake name..."
              placeholderTextColor={theme.textMuted}
              value={name}
              onChangeText={setName}
              maxLength={16}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />

            <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
              <Text style={styles.btnText}>CONTINUE →</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    alignItems: 'center',
  },
  emoji: { fontSize: 60, marginBottom: 16 },
  title: {
    color: theme.text,
    fontSize: fonts.title,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    color: theme.textMuted,
    textAlign: 'center',
    marginBottom: 12,
    fontSize: fonts.body,
    lineHeight: 22,
  },
  label: {
    color: theme.accent,
    fontSize: fonts.small,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  input: {
    backgroundColor: theme.card,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: theme.cardBorder,
    color: theme.text,
    fontSize: fonts.heading,
    paddingHorizontal: 20,
    paddingVertical: 14,
    width: '100%',
    textAlign: 'center',
    marginBottom: 20,
  },
  btn: {
    backgroundColor: theme.accent,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  btnText: {
    color: '#000',
    fontWeight: '800',
    fontSize: fonts.body,
  },
});
