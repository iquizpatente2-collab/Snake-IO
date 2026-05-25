import React, { useState, useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import {
  AppScreen,
  GameState,
  HighScoreEntry,
  PlayerSettings,
} from './src/types/game';
import {
  loadSettings,
  saveSettings,
  loadHighScores,
  addHighScore,
  loadSavedGame,
  saveGame,
  clearSavedGame,
  hasAcceptedRules,
  setRulesAccepted,
  incrementGamesPlayed,
  isValidSavedGame,
  createDefaultSettings,
} from './src/storage/gameStorage';
import { SplashScreen } from './src/screens/SplashScreen';
import { RulesScreen } from './src/screens/RulesScreen';
import { PlayerNameScreen } from './src/screens/PlayerNameScreen';
import { CustomHeadSetupScreen } from './src/screens/CustomHeadSetupScreen';
import { MenuScreen } from './src/screens/MenuScreen';
import { GameScreen } from './src/screens/GameScreen';
import { GameOverScreen } from './src/screens/GameOverScreen';
import { HighScoresScreen } from './src/screens/HighScoresScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { theme } from './src/constants/theme';
import { resolveCustomHeadUri } from './src/utils/customHeadImage';
import { createInitialGameState } from './src/game/gameReducer';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('splash');
  const [settings, setSettings] = useState<PlayerSettings>(createDefaultSettings());
  const [highScores, setHighScores] = useState<HighScoreEntry[]>([]);
  const [savedGameState, setSavedGameState] = useState<GameState | null>(null);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [gameInitialState, setGameInitialState] = useState<GameState | undefined>();
  const [gameAutoStart, setGameAutoStart] = useState(true);
  const [awaitingGameStart, setAwaitingGameStart] = useState(false);
  const [lastGameResult, setLastGameResult] = useState<{
    score: number;
    level: number;
    isVictory: boolean;
    isNewHighScore: boolean;
  }>({ score: 0, level: 1, isVictory: false, isNewHighScore: false });
  const [pendingNewGame, setPendingNewGame] = useState(false);

  useEffect(() => {
    (async () => {
      const [s, scores, saved] = await Promise.all([
        loadSettings(),
        loadHighScores(),
        loadSavedGame(),
      ]);
      setSettings(s);
      if (s.customHeadUri) {
        const resolved = await resolveCustomHeadUri(s.customHeadUri);
        if (resolved !== s.customHeadUri) {
          const updated = { ...s, customHeadUri: resolved };
          await saveSettings(updated);
          setSettings(updated);
        }
      }
      setHighScores(scores);
      if (isValidSavedGame(saved)) {
        setSavedGameState(saved!.gameState);
        setHasSavedGame(true);
      }
    })();
  }, []);

  const handleSplashFinish = useCallback(async () => {
    const accepted = await hasAcceptedRules();
    setScreen(accepted ? 'menu' : 'rules');
  }, []);

  const handleRulesAccept = useCallback(async () => {
    await setRulesAccepted();
    setScreen('menu');
  }, []);

  const prepareNewGame = useCallback(async () => {
    await clearSavedGame();
    setHasSavedGame(false);
    setSavedGameState(null);
    setPendingNewGame(false);
    await incrementGamesPlayed();
    const updated = await loadSettings();
    setSettings(updated);
    setGameAutoStart(false);
    setAwaitingGameStart(true);
    setGameInitialState(createInitialGameState(updated.difficulty));
    setScreen('game');
  }, []);

  const handleNewGame = useCallback(async () => {
    const currentSettings = await loadSettings();
    setSettings(currentSettings);

    if (currentSettings.gamesPlayed < 5) {
      setPendingNewGame(true);
      setScreen('playerName');
    } else {
      await prepareNewGame();
    }
  }, [prepareNewGame]);

  const handlePlayerNameSubmit = useCallback(
    async (name: string) => {
      const updated = { ...settings, playerName: name };
      await saveSettings(updated);
      setSettings(updated);
      if (!pendingNewGame) return;

      if (updated.gamesPlayed === 0) {
        setScreen('customHeadSetup');
      } else {
        await prepareNewGame();
      }
    },
    [settings, pendingNewGame, prepareNewGame],
  );

  const handleHeadSetupContinue = useCallback(async () => {
    await prepareNewGame();
  }, [prepareNewGame]);

  const handleHeadSetupSkip = useCallback(async () => {
    await prepareNewGame();
  }, [prepareNewGame]);

  const handleResumeGame = useCallback(() => {
    if (savedGameState) {
      setGameAutoStart(false);
      setAwaitingGameStart(false);
      setGameInitialState({ ...savedGameState, status: 'paused' });
      setScreen('game');
    }
  }, [savedGameState]);

  const handleGameOver = useCallback(
    async (state: GameState) => {
      await clearSavedGame();
      setHasSavedGame(false);
      setSavedGameState(null);

      const scoreToSave = Math.max(
        state.peakScore ?? 0,
        state.score ?? 0,
      );

      const isNewHighScore =
        scoreToSave > 0 &&
        (highScores.length < 5 ||
          scoreToSave > (highScores[highScores.length - 1]?.score ?? 0));
      const isVictory = scoreToSave >= 1000;

      if (scoreToSave > 0) {
        try {
          const updated = await addHighScore({
            name: settings.playerName || 'Snake',
            score: scoreToSave,
            level: state.level,
            date: new Date().toISOString(),
          });
          setHighScores(updated);
        } catch {
          const fallback = await loadHighScores();
          setHighScores(fallback);
        }
      }

      setLastGameResult({
        score: state.score,
        level: state.level,
        isVictory,
        isNewHighScore: isNewHighScore && scoreToSave > 0,
      });
      setScreen('gameOver');
    },
    [highScores, settings.playerName],
  );

  const openHighScores = useCallback(async () => {
    const scores = await loadHighScores();
    setHighScores(scores);
    setScreen('highScores');
  }, []);

  const handleQuitGame = useCallback(async (state: GameState) => {
    if (state.status === 'playing' || (state.status === 'paused' && !awaitingGameStart)) {
      await saveGame({
        gameState: { ...state, status: 'paused' },
        settings,
        savedAt: new Date().toISOString(),
      });
      setSavedGameState({ ...state, status: 'paused' });
      setHasSavedGame(true);
    }
    setAwaitingGameStart(false);
    setScreen('menu');
  }, [settings, awaitingGameStart]);

  const handleSettingsSave = useCallback(async (newSettings: PlayerSettings) => {
    await saveSettings(newSettings);
    setSettings(newSettings);
  }, []);

  const renderScreen = () => {
    switch (screen) {
      case 'splash':
        return <SplashScreen onFinish={handleSplashFinish} />;

      case 'rules':
        return <RulesScreen onAccept={handleRulesAccept} />;

      case 'playerName':
        return (
          <PlayerNameScreen
            gameNumber={settings.gamesPlayed + 1}
            onSubmit={handlePlayerNameSubmit}
          />
        );

      case 'customHeadSetup':
        return (
          <CustomHeadSetupScreen
            settings={settings}
            onSaveSettings={handleSettingsSave}
            onContinue={handleHeadSetupContinue}
            onSkip={handleHeadSetupSkip}
          />
        );

      case 'menu':
        return (
          <MenuScreen
            playerName={settings.playerName}
            hasSavedGame={hasSavedGame}
            onNewGame={handleNewGame}
            onResume={handleResumeGame}
            onHighScores={openHighScores}
            onSettings={() => setScreen('settings')}
            onRules={() => setScreen('rules')}
          />
        );

      case 'game':
        return (
          <GameScreen
            settings={settings}
            initialState={gameInitialState}
            autoStart={gameAutoStart}
            awaitingStart={awaitingGameStart}
            onGameOver={handleGameOver}
            onQuit={(currentState) => handleQuitGame(currentState)}
          />
        );

      case 'gameOver':
        return (
          <GameOverScreen
            score={lastGameResult.score}
            level={lastGameResult.level}
            isVictory={lastGameResult.isVictory}
            isNewHighScore={lastGameResult.isNewHighScore}
            onPlayAgain={handleNewGame}
            onMenu={() => setScreen('menu')}
          />
        );

      case 'highScores':
        return (
          <HighScoresScreen
            scores={highScores}
            onBack={() => setScreen('menu')}
          />
        );

      case 'settings':
        return (
          <SettingsScreen
            settings={settings}
            onSave={handleSettingsSave}
            onBack={() => setScreen('menu')}
          />
        );

      default:
        return null;
    }
  };

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        {renderScreen()}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.bg,
  },
});
