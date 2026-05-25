import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme, fonts } from '../constants/theme';

interface Props {
  score: number;
  level: number;
  isVictory: boolean;
  isNewHighScore: boolean;
  onPlayAgain: () => void;
  onMenu: () => void;
}

export function GameOverScreen({
  score,
  level,
  isVictory,
  isNewHighScore,
  onPlayAgain,
  onMenu,
}: Props) {
  const scale = useRef(new Animated.Value(0)).current;
  const confetti = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 3, useNativeDriver: true }).start();

    if (isVictory || isNewHighScore) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(confetti, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.timing(confetti, { toValue: 0, duration: 800, useNativeDriver: true }),
        ]),
      ).start();
    }
  }, [scale, confetti, isVictory, isNewHighScore]);

  const pulseScale = confetti.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  return (
    <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.content}>
          <Animated.View style={{ transform: [{ scale }] }}>
            <Text style={styles.emoji}>
              {isVictory ? '🏆' : isNewHighScore ? '🎉' : '💀'}
            </Text>
            <Text style={[styles.title, isVictory && styles.victoryTitle]}>
              {isVictory ? 'VICTORY!' : isNewHighScore ? 'NEW HIGH SCORE!' : 'GAME OVER'}
            </Text>
          </Animated.View>

          {(isVictory || isNewHighScore) && (
            <Animated.Text
              style={[styles.confetti, { transform: [{ scale: pulseScale }] }]}
            >
              ✨ 🎊 ⭐ 🎊 ✨
            </Animated.Text>
          )}

          <View style={styles.statsCard}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Final Score</Text>
              <Text style={styles.statValue}>{score}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Level Reached</Text>
              <Text style={styles.statValue}>{level}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={onPlayAgain}>
            <Text style={styles.primaryText}>🔄 PLAY AGAIN</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={onMenu}>
            <Text style={styles.secondaryText}>🏠 MAIN MENU</Text>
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
  emoji: {
    fontSize: 72,
    textAlign: 'center',
    marginBottom: 8,
  },
  title: {
    color: theme.danger,
    fontSize: fonts.title,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 16,
  },
  victoryTitle: {
    color: theme.gold,
  },
  confetti: {
    fontSize: 28,
    marginBottom: 20,
  },
  statsCard: {
    backgroundColor: theme.card,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    color: theme.textMuted,
    fontSize: fonts.body,
  },
  statValue: {
    color: theme.accent,
    fontSize: fonts.heading,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: theme.cardBorder,
    marginVertical: 14,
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
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  secondaryText: {
    color: theme.text,
    fontWeight: '700',
    fontSize: fonts.body,
  },
});
