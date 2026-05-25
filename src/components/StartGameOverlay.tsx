import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { theme, fonts } from '../constants/theme';

interface Props {
  playerName: string;
  onStart: () => void;
  onQuit: () => void;
}

export function StartGameOverlay({ playerName, onStart, onQuit }: Props) {
  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.emoji}>👑🐍</Text>
        <Text style={styles.title}>Ready, {playerName}?</Text>
        <Text style={styles.subtitle}>
          Your kingdom awaits. Tap below when you are ready to slither!
        </Text>

        <TouchableOpacity style={styles.primaryBtn} onPress={onStart}>
          <Text style={styles.primaryText}>▶ START GAME</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={onQuit}>
          <Text style={styles.secondaryText}>← Back to Menu</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 110,
  },
  card: {
    backgroundColor: theme.card,
    borderRadius: 20,
    padding: 28,
    width: '85%',
    borderWidth: 1,
    borderColor: theme.cardBorder,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    color: theme.text,
    fontSize: fonts.heading,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    color: theme.textMuted,
    fontSize: fonts.small,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  primaryBtn: {
    backgroundColor: theme.accent,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 32,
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
    paddingVertical: 10,
  },
  secondaryText: {
    color: theme.textMuted,
    fontWeight: '600',
    fontSize: fonts.small,
  },
});
