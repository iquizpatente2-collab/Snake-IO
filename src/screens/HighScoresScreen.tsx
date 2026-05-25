import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HighScoreEntry } from '../types/game';
import { theme, fonts } from '../constants/theme';

interface Props {
  scores: HighScoreEntry[];
  onBack: () => void;
}

export function HighScoresScreen({ scores, onBack }: Props) {
  const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

  return (
    <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.header}>
          <Text style={styles.title}>🏆 Top 5 Scores</Text>
        </View>

        {scores.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🐍</Text>
            <Text style={styles.emptyText}>No scores yet. Play to set a record!</Text>
          </View>
        ) : (
          <FlatList
            data={scores}
            keyExtractor={(_, i) => String(i)}
            contentContainerStyle={styles.list}
            renderItem={({ item, index }) => (
              <View style={[styles.row, index === 0 && styles.topRow]}>
                <Text style={styles.medal}>{medals[index] ?? `#${index + 1}`}</Text>
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.date}>
                    Level {item.level} • {new Date(item.date).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={styles.score}>{item.score}</Text>
              </View>
            )}
          />
        )}

        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>← BACK</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    color: theme.gold,
    fontSize: fonts.title,
    fontWeight: '800',
  },
  list: {
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  topRow: {
    borderColor: theme.gold,
    borderWidth: 2,
  },
  medal: {
    fontSize: 28,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    color: theme.text,
    fontSize: fonts.body,
    fontWeight: '700',
  },
  date: {
    color: theme.textMuted,
    fontSize: fonts.tiny,
    marginTop: 2,
  },
  score: {
    color: theme.accent,
    fontSize: fonts.heading,
    fontWeight: '800',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji: { fontSize: 60, marginBottom: 12 },
  emptyText: {
    color: theme.textMuted,
    fontSize: fonts.body,
  },
  backBtn: {
    margin: 20,
    backgroundColor: theme.card,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  backText: {
    color: theme.text,
    fontWeight: '700',
    fontSize: fonts.body,
  },
});
