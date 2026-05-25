import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { theme, fonts } from '../constants/theme';

interface Props {
  onResume: () => void;
  onSave: () => void;
  onQuit: () => void;
}

export function PauseOverlay({ onResume, onSave, onQuit }: Props) {
  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.title}>⏸ PAUSED</Text>
        <Text style={styles.subtitle}>Game saved automatically</Text>

        <TouchableOpacity style={styles.primaryBtn} onPress={onResume}>
          <Text style={styles.primaryText}>▶ RESUME</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={onSave}>
          <Text style={styles.secondaryText}>💾 SAVE & PAUSE</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.dangerBtn} onPress={onQuit}>
          <Text style={styles.dangerText}>✕ QUIT TO MENU</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  card: {
    backgroundColor: theme.card,
    borderRadius: 20,
    padding: 28,
    width: '80%',
    borderWidth: 1,
    borderColor: theme.cardBorder,
    alignItems: 'center',
  },
  title: {
    color: theme.text,
    fontSize: fonts.heading,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    color: theme.textMuted,
    fontSize: fonts.small,
    marginBottom: 24,
  },
  primaryBtn: {
    backgroundColor: theme.accent,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryText: {
    color: '#000',
    fontWeight: '800',
    fontSize: fonts.body,
  },
  secondaryBtn: {
    backgroundColor: theme.bgSecondary,
    borderRadius: 14,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  secondaryText: {
    color: theme.text,
    fontWeight: '600',
    fontSize: fonts.body,
  },
  dangerBtn: {
    paddingVertical: 12,
  },
  dangerText: {
    color: theme.danger,
    fontWeight: '600',
    fontSize: fonts.small,
  },
});
