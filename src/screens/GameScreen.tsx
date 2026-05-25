import React, { useReducer, useCallback, useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  PanResponder,
  LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { GameState, Direction, PlayerSettings } from '../types/game';
import { gameReducer, createInitialGameState } from '../game/gameReducer';
import { useGameLoop } from '../hooks/useGameLoop';
import { getCustomHeadDisplayUri } from '../utils/customHeadImage';
import { saveGame, loadHighScores } from '../storage/gameStorage';
import { GameBoard } from '../components/GameBoard';
import { GameCanvas } from '../components/GameCanvas';
import { FoodRenderer } from '../components/FoodRenderer';
import { ObstacleRenderer } from '../components/ObstacleRenderer';
import { BombRenderer } from '../components/BombRenderer';
import { PowerUpRenderer } from '../components/PowerUpRenderer';
import { BonusLifeRenderer } from '../components/BonusLifeRenderer';
import { HUD } from '../components/HUD';
import { DPad } from '../components/DPad';
import { PauseOverlay } from '../components/PauseOverlay';
import { StartGameOverlay } from '../components/StartGameOverlay';
import { BoardLayoutProvider } from '../context/BoardLayoutContext';
import { theme } from '../constants/theme';

interface Props {
  settings: PlayerSettings;
  initialState?: GameState;
  autoStart?: boolean;
  awaitingStart?: boolean;
  onGameOver: (state: GameState) => void;
  onQuit: (state: GameState) => void;
}

export function GameScreen({
  settings,
  initialState,
  autoStart = true,
  awaitingStart = false,
  onGameOver,
  onQuit,
}: Props) {
  const [state, dispatch] = useReducer(
    gameReducer,
    initialState ?? createInitialGameState(settings.difficulty),
  );
  const [now, setNow] = useState(Date.now());
  const [boardArea, setBoardArea] = useState({ width: 0, height: 0 });
  const [bestScore, setBestScore] = useState(0);
  const stateRef = useRef(state);
  stateRef.current = state;
  const gameOverReported = useRef(false);
  const [gameStarted, setGameStarted] = useState(!awaitingStart);

  useEffect(() => {
    if (awaitingStart) {
      setGameStarted(false);
      return;
    }
    if (autoStart && state.status === 'paused') {
      const id = setTimeout(() => dispatch({ type: 'RESUME' }), 200);
      return () => clearTimeout(id);
    }
  }, [autoStart, awaitingStart]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 400);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    loadHighScores().then((scores) => {
      const top = scores.length > 0 ? scores[0].score : 0;
      setBestScore(top);
    });
  }, []);

  useEffect(() => {
    if (state.score > bestScore) {
      setBestScore(state.score);
    }
  }, [state.score, bestScore]);

  useEffect(() => {
    if (state.status !== 'gameover') {
      gameOverReported.current = false;
      return;
    }
    if (gameOverReported.current) return;
    gameOverReported.current = true;
    onGameOver(stateRef.current);
  }, [state.status, onGameOver]);

  const handleAutoSave = useCallback(
    (s: GameState) => {
      if (s.status === 'playing' || s.status === 'paused') {
        saveGame({ gameState: s, settings, savedAt: new Date().toISOString() });
      }
    },
    [settings],
  );

  useGameLoop(state, dispatch, handleAutoSave);

  const setDirection = useCallback((dir: Direction) => {
    dispatch({ type: 'SET_DIRECTION', direction: dir });
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > 20 || Math.abs(gs.dy) > 20,
      onPanResponderRelease: (_, gs) => {
        const { dx, dy } = gs;
        if (Math.abs(dx) > Math.abs(dy)) {
          setDirection(dx > 0 ? 'RIGHT' : 'LEFT');
        } else {
          setDirection(dy > 0 ? 'DOWN' : 'UP');
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
    }),
  ).current;

  const handlePause = () => {
    dispatch({ type: 'PAUSE' });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleResume = () => {
    dispatch({ type: 'RESUME' });
  };

  const handleStartGame = () => {
    dispatch({ type: 'RESUME' });
    setGameStarted(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleSave = () => {
    handleAutoSave({ ...state, status: 'paused' });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleBoardLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setBoardArea({ width, height });
  };

  return (
    <SafeAreaView style={styles.container} {...panResponder.panHandlers}>
      <View style={styles.hudSection}>
        <HUD state={state} now={now} bestScore={bestScore} />
      </View>

      <BoardLayoutProvider
        boardAreaWidth={boardArea.width}
        boardAreaHeight={boardArea.height}
      >
        <View style={styles.boardArea} onLayout={handleBoardLayout}>
          <GameBoard>
            <ObstacleRenderer obstacles={state.obstacles} />
            <FoodRenderer foods={state.foods} />
            <BombRenderer bombs={state.bombs} now={now} />
            <PowerUpRenderer powerUps={state.powerUps} />
            <BonusLifeRenderer bonusLife={state.bonusLife} />
            <GameCanvas
              snake={state.snake}
              skinColorId={settings.snakeSkinColor}
              customHeadUri={getCustomHeadDisplayUri(
                settings.customHeadUri,
                settings.customHeadVersion,
              )}
              direction={state.nextDirection}
            />
          </GameBoard>
        </View>

        <View style={styles.controlsBar}>
          <TouchableOpacity
            style={[styles.pauseBtn, !gameStarted && styles.pauseBtnDisabled]}
            onPress={handlePause}
            disabled={!gameStarted}
          >
            <Text style={styles.pauseText}>⏸</Text>
          </TouchableOpacity>
          <DPad onDirection={setDirection} />
          <View style={styles.controlsSpacer} />
        </View>

        {!gameStarted && state.status === 'paused' && (
          <StartGameOverlay
            playerName={settings.playerName}
            onStart={handleStartGame}
            onQuit={() => onQuit(stateRef.current)}
          />
        )}

        {gameStarted && state.status === 'paused' && (
          <PauseOverlay
            onResume={handleResume}
            onSave={handleSave}
            onQuit={() => onQuit(stateRef.current)}
          />
        )}
      </BoardLayoutProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  hudSection: {
    zIndex: 10,
  },
  boardArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingBottom: 4,
    paddingTop: 2,
    zIndex: 10,
  },
  pauseBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  pauseText: {
    fontSize: 20,
  },
  pauseBtnDisabled: {
    opacity: 0.35,
  },
  controlsSpacer: {
    width: 60,
  },
});
