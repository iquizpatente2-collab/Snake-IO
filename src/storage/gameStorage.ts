import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GameState,
  HighScoreEntry,
  PlayerSettings,
  SavedGame,
} from '../types/game';
import { SNAKE_SKIN_COLORS } from '../constants/gameConstants';

const KEYS = {
  settings: '@snake_settings',
  highScores: '@snake_high_scores',
  savedGame: '@snake_saved_game',
  rulesAccepted: '@snake_rules_accepted_v2',
};

const defaultSettings: PlayerSettings = {
  snakeSkinColor: SNAKE_SKIN_COLORS[0].id,
  customHeadUri: null,
  customHeadVersion: 0,
  playerName: 'Snake',
  gamesPlayed: 0,
  soundEnabled: true,
  difficulty: 'easy',
};

export async function loadSettings(): Promise<PlayerSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.settings);
    if (raw) return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {}
  return { ...defaultSettings };
}

export async function saveSettings(settings: PlayerSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export async function loadHighScores(): Promise<HighScoreEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.highScores);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export async function addHighScore(entry: HighScoreEntry): Promise<HighScoreEntry[]> {
  const scores = await loadHighScores();
  const normalized: HighScoreEntry = {
    name: entry.name?.trim() || 'Snake',
    score: Math.max(0, Math.floor(entry.score)),
    level: Math.max(1, entry.level ?? 1),
    date: entry.date ?? new Date().toISOString(),
  };
  if (normalized.score <= 0) {
    return scores;
  }
  scores.push(normalized);
  scores.sort((a, b) => b.score - a.score);
  const top5 = scores.slice(0, 5);
  await AsyncStorage.setItem(KEYS.highScores, JSON.stringify(top5));
  return top5;
}

export async function saveGame(saved: SavedGame): Promise<void> {
  await AsyncStorage.setItem(KEYS.savedGame, JSON.stringify(saved));
}

export async function loadSavedGame(): Promise<SavedGame | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.savedGame);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

export async function clearSavedGame(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.savedGame);
}

export async function hasAcceptedRules(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.rulesAccepted);
  return val === 'true';
}

export async function setRulesAccepted(): Promise<void> {
  await AsyncStorage.setItem(KEYS.rulesAccepted, 'true');
}

export async function incrementGamesPlayed(): Promise<number> {
  const settings = await loadSettings();
  settings.gamesPlayed += 1;
  await saveSettings(settings);
  return settings.gamesPlayed;
}

export function createDefaultSettings(): PlayerSettings {
  return { ...defaultSettings };
}

export function isValidSavedGame(saved: SavedGame | null): saved is SavedGame {
  return (
    saved !== null &&
    saved.gameState !== undefined &&
    saved.gameState.status !== 'gameover'
  );
}
