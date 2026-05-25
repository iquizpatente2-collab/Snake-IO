import {
  Bomb,
  BonusLife,
  FoodItem,
  FoodType,
  GameState,
  Obstacle,
  Position,
  PowerUp,
  PowerUpType,
} from '../types/game';
import {
  BOMB_LIFETIME_MS,
  BONUS_LIFE_DURATION_MS,
  BOMB_SPAWN_CHANCE,
  BONUS_LIFE_SPAWN_CHANCE,
  FOOD_SCORES,
  GRID_COLS,
  INITIAL_LIVES,
  MAX_GRAPES_PER_LEVEL,
  OBSTACLE_COUNT,
  PLAYER_OBSTACLE_COUNT,
  PLAYER_TICK_MS,
  POWERUP_LIFETIME_MS,
  POWERUP_SPAWN_CHANCE,
} from '../constants/gameConstants';
import { getActiveGridRows } from './gameLayout';
import { PlayerDifficulty } from '../types/game';
import {
  generateId,
  getAllOccupied,
  getRandomEmptyPosition,
} from './gameUtils';
import { directionToVelocity } from './movementUtils';
import { SNAKE_SPEED_CPS } from '../constants/gameConstants';

function pickFoodType(grapesSpawned: number): FoodType {
  if (grapesSpawned < MAX_GRAPES_PER_LEVEL && Math.random() < 0.04) {
    return 'grapes';
  }
  if (Math.random() < 0.25) return 'banana';
  return 'apple';
}

function pickPowerUpType(): PowerUpType {
  const types: PowerUpType[] = ['magnet', 'speedCompensator', 'shield'];
  return types[Math.floor(Math.random() * types.length)];
}

export function createInitialSnake(): Position[] {
  const cx = Math.floor(GRID_COLS / 2);
  const cy = Math.floor(getActiveGridRows() / 2);
  return [
    { x: cx + 0.5, y: cy + 0.5 },
    { x: cx - 0.5, y: cy + 0.5 },
    { x: cx - 1.5, y: cy + 0.5 },
  ];
}

export function generateObstacles(
  stage: GameState['difficultyStage'],
  occupied: Set<string>,
  countOverride?: number,
): Obstacle[] {
  const count = countOverride ?? OBSTACLE_COUNT[stage];
  const obstacles: Obstacle[] = [];
  const localOccupied = new Set(occupied);

  for (let i = 0; i < count; i++) {
    const pos = getRandomEmptyPosition(localOccupied);
    if (!pos) break;
    localOccupied.add(`${pos.x},${pos.y}`);
    obstacles.push({
      id: generateId(),
      position: pos,
      variant: Math.floor(Math.random() * 4),
    });
  }
  return obstacles;
}

export function spawnFood(
  state: GameState,
  occupied: Set<string>,
  forceType?: FoodType,
): { food: FoodItem | null; grapesIncrement: number } {
  const pos = getRandomEmptyPosition(occupied);
  if (!pos) return { food: null, grapesIncrement: 0 };

  const type = forceType ?? pickFoodType(state.grapesSpawnedThisLevel);
  const grapesIncrement = type === 'grapes' ? 1 : 0;

  return {
    food: {
      id: generateId(),
      type,
      position: pos,
    },
    grapesIncrement,
  };
}

export function trySpawnBomb(
  state: GameState,
  occupied: Set<string>,
  now: number,
): Bomb | null {
  if (state.bombs.length >= 2) return null;
  const chance =
    state.playerDifficulty === 'easy' ? BOMB_SPAWN_CHANCE * 0.35 : BOMB_SPAWN_CHANCE;
  if (Math.random() > chance) return null;

  const pos = getRandomEmptyPosition(occupied);
  if (!pos) return null;

  return {
    id: generateId(),
    position: pos,
    spawnedAt: now,
  };
}

export function trySpawnPowerUp(
  state: GameState,
  occupied: Set<string>,
  now: number,
): PowerUp | null {
  if (state.powerUps.length >= 1) return null;
  if (Math.random() > POWERUP_SPAWN_CHANCE) return null;

  const pos = getRandomEmptyPosition(occupied);
  if (!pos) return null;

  return {
    id: generateId(),
    type: pickPowerUpType(),
    position: pos,
    spawnedAt: now,
  };
}

export function trySpawnBonusLife(
  state: GameState,
  occupied: Set<string>,
  now: number,
): BonusLife | null {
  if (state.bonusLife) return null;
  if (state.lives >= 3) return null;
  if (Math.random() > BONUS_LIFE_SPAWN_CHANCE) return null;

  const pos = getRandomEmptyPosition(occupied);
  if (!pos) return null;

  return {
    id: generateId(),
    position: pos,
    spawnedAt: now,
    expiresAt: now + BONUS_LIFE_DURATION_MS,
  };
}

export function expireEntities(state: GameState, now: number): Partial<GameState> {
  const bombs = state.bombs.filter((b) => now - b.spawnedAt < BOMB_LIFETIME_MS);
  const powerUps = state.powerUps.filter((p) => now - p.spawnedAt < POWERUP_LIFETIME_MS);
  const bonusLife =
    state.bonusLife && now < state.bonusLife.expiresAt ? state.bonusLife : null;

  return { bombs, powerUps, bonusLife };
}

export function ensureMinimumFood(state: GameState): GameState {
  if (state.foods.length >= 2) return state;

  let next = { ...state };
  const occupied = buildOccupiedSet(next);

  while (next.foods.length < 2) {
    const { food, grapesIncrement } = spawnFood(next, occupied);
    if (!food) break;
    occupied.add(`${food.position.x},${food.position.y}`);
    next = {
      ...next,
      foods: [...next.foods, food],
      grapesSpawnedThisLevel: next.grapesSpawnedThisLevel + grapesIncrement,
    };
  }
  return next;
}

export function buildOccupiedSet(state: GameState): Set<string> {
  const positions: Position[] = [
    ...state.snake.map((s) => ({
      x: Math.floor(s.x),
      y: Math.floor(s.y),
    })),
    ...state.obstacles.map((o) => o.position),
    ...state.bombs.map((b) => b.position),
    ...state.powerUps.map((p) => p.position),
    ...state.foods.map((f) => f.position),
  ];
  if (state.bonusLife) positions.push(state.bonusLife.position);
  return getAllOccupied(positions);
}

export function createInitialGameState(playerDifficulty: PlayerDifficulty = 'easy'): GameState {
  const snake = createInitialSnake();
  const occupied = getAllOccupied(snake);
  const stageMap: Record<PlayerDifficulty, GameState['difficultyStage']> = {
    easy: 'easy',
    medium: 'medium',
    hard: 'hard',
  };
  const stage = stageMap[playerDifficulty];
  const obstacles = generateObstacles(stage, occupied, PLAYER_OBSTACLE_COUNT[playerDifficulty]);
  obstacles.forEach((o) => occupied.add(`${o.position.x},${o.position.y}`));

  const now = Date.now();
  const speed = SNAKE_SPEED_CPS[playerDifficulty];

  let state: GameState = {
    snake,
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    velocity: directionToVelocity('RIGHT', speed),
    inputQueue: [],
    score: 0,
    peakScore: 0,
    lives: INITIAL_LIVES,
    level: 1,
    difficultyStage: stage,
    playerDifficulty,
    foods: [],
    obstacles,
    bombs: [],
    powerUps: [],
    bonusLife: null,
    effects: {
      magnetUntil: 0,
      speedCompensatorUntil: 0,
      shield: false,
    },
    grapesSpawnedThisLevel: 0,
    status: 'paused',
    tickCount: 0,
    lastTickAt: now,
    lastTickInterval: Math.round(1000 / speed),
  };

  state = ensureMinimumFood(state);
  return state;
}

export { FOOD_SCORES, BOMB_LIFETIME_MS, BONUS_LIFE_DURATION_MS };
