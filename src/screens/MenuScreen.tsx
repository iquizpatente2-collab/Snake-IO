import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme, fonts } from '../constants/theme';

interface Props {
  playerName: string;
  hasSavedGame: boolean;
  onNewGame: () => void;
  onResume: () => void;
  onHighScores: () => void;
  onSettings: () => void;
  onRules: () => void;
}

export function MenuScreen({
  playerName,
  hasSavedGame,
  onNewGame,
  onResume,
  onHighScores,
  onSettings,
  onRules,
}: Props) {
  return (
    <LinearGradient colors={[theme.gradientStart, theme.gradientMid, theme.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.content}>
          <Text style={styles.logo}>🐍</Text>
          <Text style={styles.title}>Queen Cobra Zainab</Text>
          <Text style={styles.welcome}>Hey, you snake in human form… welcome to your kingdom! 😄</Text>
          <Text style={styles.snakeLine}>Snake: {playerName}</Text>

          {hasSavedGame && (
            <TouchableOpacity style={styles.resumeBtn} onPress={onResume}>
              <Text style={styles.resumeText}>▶ RESUME GAME</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.primaryBtn} onPress={onNewGame}>
            <Text style={styles.primaryText}>🎮 NEW GAME</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={onHighScores}>
            <Text style={styles.secondaryText}>🏆 HIGH SCORES</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={onSettings}>
            <Text style={styles.secondaryText}>⚙️ SETTINGS</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkBtn} onPress={onRules}>
            <Text style={styles.linkText}>📜 View Rules</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logo: { fontSize: 72, marginBottom: 4 },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: theme.accent,
    letterSpacing: 1,
    marginBottom: 8,
    textAlign: 'center',
  },
  welcome: {
    color: theme.text,
    fontSize: fonts.body,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '600',
    marginBottom: 6,
  },
  snakeLine: {
    color: theme.textMuted,
    fontSize: fonts.small,
    marginBottom: 28,
  },
  resumeBtn: {
    backgroundColor: theme.warning,
    borderRadius: 16,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  resumeText: {
    color: '#000',
    fontWeight: '800',
    fontSize: fonts.body,
  },
  primaryBtn: {
    backgroundColor: theme.accent,
    borderRadius: 16,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryText: {
    color: '#000',
    fontWeight: '800',
    fontSize: fonts.body,
  },
  secondaryBtn: {
    backgroundColor: theme.card,
    borderRadius: 16,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  secondaryText: {
    color: theme.text,
    fontWeight: '700',
    fontSize: fonts.body,
  },
  linkBtn: {
    marginTop: 16,
    padding: 8,
  },
  linkText: {
    color: theme.textMuted,
    fontSize: fonts.small,
  },
});
