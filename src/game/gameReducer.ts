import { GameState, PlayerDifficulty, Direction } from '../types/game';
import { PLAYER_TICK_MS } from '../constants/gameConstants';
import { processContinuousFrame, normalizeLoadedState } from './continuousMovement';
import { canChangeDirection } from './gameUtils';
import { createInitialGameState as buildInitialState } from './spawnManager';
import { MAX_INPUT_QUEUE } from './movementUtils';
import { getSnakeSpeedCps } from './continuousMovement';
import { directionToVelocity } from './movementUtils';

export type GameAction =
  | { type: 'SET_DIRECTION'; direction: Direction }
  | { type: 'FRAME'; now: number; deltaMs: number }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESTART'; playerDifficulty?: PlayerDifficulty }
  | { type: 'LOAD_STATE'; state: GameState };

function queueDirection(state: GameState, direction: Direction): GameState {
  const queue = [...(state.inputQueue ?? [])];
  const activeDir =
    queue.length > 0 ? queue[queue.length - 1] : state.nextDirection ?? state.direction;

  if (!canChangeDirection(activeDir, direction)) {
    return state;
  }

  if (queue.length >= MAX_INPUT_QUEUE) {
    return state;
  }

  if (queue[queue.length - 1] === direction) {
    return state;
  }

  return {
    ...state,
    inputQueue: [...queue, direction],
    nextDirection: direction,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_DIRECTION':
      return queueDirection(state, action.direction);

    case 'FRAME':
      return processContinuousFrame(state, action.now, action.deltaMs);

    case 'PAUSE':
      if (state.status === 'playing') {
        return { ...state, status: 'paused', inputQueue: [] };
      }
      return state;

    case 'RESUME':
      if (state.status === 'paused') {
        const now = Date.now();
        const speed = getSnakeSpeedCps(state, now);
        return {
          ...state,
          status: 'playing',
          lastTickAt: now,
          lastTickInterval: Math.round(1000 / speed),
          velocity: state.velocity ?? directionToVelocity(state.direction, speed),
        };
      }
      return state;

    case 'RESTART':
      return buildInitialState(action.playerDifficulty ?? state.playerDifficulty);

    case 'LOAD_STATE':
      return normalizeLoadedState({
        ...action.state,
        status: 'paused',
        playerDifficulty: action.state.playerDifficulty ?? 'easy',
        lastTickInterval:
          action.state.lastTickInterval ??
          PLAYER_TICK_MS[action.state.playerDifficulty ?? 'easy'],
      });

    default:
      return state;
  }
}

export function createInitialGameState(playerDifficulty: PlayerDifficulty = 'easy'): GameState {
  return buildInitialState(playerDifficulty);
}

export function getTickInterval(state: GameState, now: number): number {
  const speed = getSnakeSpeedCps(state, now);
  return Math.round(1000 / speed);
}

export { INITIAL_LIVES, MAX_LIVES } from '../constants/gameConstants';
