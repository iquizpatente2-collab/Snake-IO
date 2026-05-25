import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { GameState } from '../types/game';
import { PLAYER_DIFFICULTY_LABELS } from '../constants/gameConstants';
import { theme } from '../constants/theme';

interface Props {
  state: GameState;
  now: number;
  bestScore?: number;
}

export function HUD({ state, now, bestScore = 0 }: Props) {
  const hearts = Array.from({ length: 3 }, (_, i) => i < state.lives);
  const hasMagnet = state.effects.magnetUntil > now;
  const hasSpeed = state.effects.speedCompensatorUntil > now;
  const hasShield = state.effects.shield;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.label}>SCORE</Text>
          <Text style={styles.scoreValue}>{String(state.score)}</Text>
          {bestScore > 0 && (
            <Text style={styles.bestScore}>BEST {bestScore}</Text>
          )}
        </View>

        <View style={styles.stat}>
          <Text style={styles.label}>LEVEL</Text>
          <Text style={styles.levelValue}>{String(state.level)}</Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.label}>MODE</Text>
          <Text style={styles.modeValue}>
            {PLAYER_DIFFICULTY_LABELS[state.playerDifficulty ?? 'easy'].toUpperCase()}
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.label}>LIVES</Text>
          <View style={styles.hearts}>
            {hearts.map((alive, i) => (
              <Text key={i} style={[styles.heart, !alive && styles.heartDead]}>
                {alive ? '❤️' : '🖤'}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.effects}>
          {hasMagnet && <Text style={styles.effectBadge}>🧲</Text>}
          {hasSpeed && <Text style={styles.effectBadge}>⚡</Text>}
          {hasShield && <Text style={styles.effectBadge}>🛡️</Text>}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.bgSecondary,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: theme.cardBorder,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  label: {
    color: theme.textMuted,
    fontSize: 9,
    letterSpacing: 0.8,
    marginBottom: 2,
    fontWeight: '600',
  },
  scoreValue: {
    color: theme.gold,
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 22,
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  bestScore: {
    color: theme.textMuted,
    fontSize: 9,
    marginTop: 1,
    fontWeight: '600',
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  levelValue: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 22,
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  modeValue: {
    color: theme.accent,
    fontSize: 12,
    fontWeight: 'bold',
    lineHeight: 16,
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  hearts: {
    flexDirection: 'row',
    gap: 1,
  },
  heart: {
    fontSize: 14,
  },
  heartDead: {
    opacity: 0.4,
  },
  effects: {
    flexDirection: 'row',
    gap: 2,
    minWidth: 28,
    justifyContent: 'flex-end',
  },
  effectBadge: {
    fontSize: 14,
  },
});
