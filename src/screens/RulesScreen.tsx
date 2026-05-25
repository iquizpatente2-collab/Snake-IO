import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GAME_RULES } from '../constants/gameConstants';
import { theme, fonts } from '../constants/theme';

interface Props {
  onAccept: () => void;
}

export function RulesScreen({ onAccept }: Props) {
  return (
    <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.content}>
          <Text style={styles.title}>📜 Rules & Regulations</Text>
          <Text style={styles.intro}>
            Read carefully before you start your snake adventure!
          </Text>

          {GAME_RULES.map((rule, i) => (
            <View key={i} style={styles.ruleCard}>
              <Text style={styles.ruleText}>{rule}</Text>
            </View>
          ))}

          <TouchableOpacity style={styles.btn} onPress={onAccept}>
            <Text style={styles.btnText}>✓ I UNDERSTAND — LET'S GO!</Text>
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
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 4,
  },
  intro: {
    color: theme.textMuted,
    textAlign: 'center',
    marginBottom: 8,
    fontSize: 11,
  },
  ruleCard: {
    backgroundColor: theme.card,
    borderRadius: 9,
    paddingVertical: 6,
    paddingHorizontal: 9,
    marginBottom: 5,
    borderLeftWidth: 3,
    borderLeftColor: theme.accent,
  },
  ruleText: {
    color: theme.text,
    fontSize: 11,
    lineHeight: 14,
  },
  btn: {
    backgroundColor: theme.accent,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 6,
  },
  btnText: {
    color: '#000',
    fontWeight: '800',
    fontSize: 12,
  },
});
