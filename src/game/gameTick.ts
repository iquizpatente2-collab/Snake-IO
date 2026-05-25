import { GameState, Position, Direction } from '../types/game';
import {
  EFFECT_DURATION_MS,
  INITIAL_LIVES,
  LIFE_PENALTY_SCORE,
  MAX_LIVES,
  PLAYER_TICK_MS,
  SEGMENTS_LOST_ON_DEATH,
} from '../constants/gameConstants';
import {
  buildOccupiedSet,
  createInitialSnake,
  ensureMinimumFood,
  expireEntities,
  generateObstacles,
  spawnFood,
  trySpawnBomb,
  trySpawnBonusLife,
  trySpawnPowerUp,
} from './spawnManager';
import {
  canChangeDirection,
  clampScore,
  getDifficultyStage,
  getLevelFromScore,
  getMagnetPullDirection,
  getNextHead,
  isOutOfBounds,
  positionsEqual,
  shortenSnake,
} from './gameUtils';

function handleDeath(state: GameState): GameState {
  const newLives = state.lives - 1;
  const newScore = clampScore(state.score - LIFE_PENALTY_SCORE);
  const newSnake = shortenSnake(state.snake, SEGMENTS_LOST_ON_DEATH);

  if (newLives <= 0) {
    return {
      ...state,
      lives: 0,
      score: newScore,
      snake: newSnake,
      status: 'gameover',
      effects: { magnetUntil: 0, speedCompensatorUntil: 0, shield: false },
    };
  }

  return {
    ...state,
    lives: newLives,
    score: newScore,
    snake: newSnake.length >= 3 ? newSnake : createInitialSnake(),
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    effects: { magnetUntil: 0, speedCompensatorUntil: 0, shield: false },
    bombs: [],
    bonusLife: null,
  };
}

function applyPowerUp(
  state: GameState,
  type: GameState['powerUps'][0]['type'],
  now: number,
): GameState['effects'] {
  const effects = { ...state.effects };
  switch (type) {
    case 'magnet':
      effects.magnetUntil = now + EFFECT_DURATION_MS.magnet;
      break;
    case 'speedCompensator':
      effects.speedCompensatorUntil = now + EFFECT_DURATION_MS.speedCompensator;
      break;
    case 'shield':
      effects.shield = true;
      break;
  }
  return effects;
}

function checkCollision(
  head: Position,
  state: GameState,
): 'none' | 'wall' | 'self' | 'obstacle' | 'bomb' {
  if (isOutOfBounds(head)) return 'wall';

  if (state.obstacles.some((o) => positionsEqual(o.position, head))) {
    return 'obstacle';
  }

  if (state.bombs.some((b) => positionsEqual(b.position, head))) {
    return 'bomb';
  }

  if (state.snake.slice(1).some((s) => positionsEqual(s, head))) {
    return 'self';
  }

  return 'none';
}

export function processTick(state: GameState, now: number): GameState {
  if (state.status !== 'playing') return state;

  const tickInterval = getTickInterval(state, now);
  let direction = state.nextDirection;
  const head = state.snake[0];

  if (!head) return state;

  if (state.effects.magnetUntil > now && state.foods.length > 0) {
    const nearest = state.foods.reduce((best, food) => {
      const dist =
        Math.abs(food.position.x - head.x) + Math.abs(food.position.y - head.y);
      const bestDist =
        Math.abs(best.position.x - head.x) + Math.abs(best.position.y - head.y);
      return dist < bestDist ? food : best;
    });
    const pullDir = getMagnetPullDirection(head, nearest.position);
    if (pullDir && canChangeDirection(state.direction, pullDir)) {
      direction = pullDir;
    }
  }

  const newHead = getNextHead(head, direction);
  const collision = checkCollision(newHead, state);

  if (collision === 'wall' || collision === 'self') {
    return handleDeath(state);
  }

  let shieldUsed = false;
  if (collision === 'obstacle' || collision === 'bomb') {
    if (state.effects.shield) {
      shieldUsed = true;
    } else {
      return handleDeath(state);
    }
  }

  let newSnake: Position[] = [newHead, ...state.snake];
  let newScore = state.score;
  let foods = [...state.foods];
  let grapesSpawned = state.grapesSpawnedThisLevel;
  let powerUps = [...state.powerUps];
  let bombs = [...state.bombs];
  let bonusLife = state.bonusLife;
  let effects = { ...state.effects, shield: shieldUsed ? false : state.effects.shield };
  let lives = state.lives;

  const eatenFoodIndex = foods.findIndex((f) => positionsEqual(f.position, newHead));
  if (eatenFoodIndex >= 0) {
    const eaten = foods[eatenFoodIndex];
    const points = eaten.type === 'apple' ? 10 : eaten.type === 'banana' ? 20 : 30;
    newScore += points;
    foods.splice(eatenFoodIndex, 1);
  } else {
    newSnake = newSnake.slice(0, -1);
  }

  const powerUpIndex = powerUps.findIndex((p) => positionsEqual(p.position, newHead));
  if (powerUpIndex >= 0) {
    effects = applyPowerUp(state, powerUps[powerUpIndex].type, now);
    powerUps.splice(powerUpIndex, 1);
  }

  if (bonusLife && positionsEqual(bonusLife.position, newHead)) {
    if (lives < MAX_LIVES) {
      lives = Math.min(MAX_LIVES, lives + 1);
    }
    bonusLife = null;
  }

  bombs = bombs.filter((b) => !positionsEqual(b.position, newHead));

  const newLevel = getLevelFromScore(newScore);
  const newStage = getDifficultyStage(newScore);
  let obstacles = state.obstacles;

  if (newLevel !== state.level) {
    grapesSpawned = 0;
    const occupied = buildOccupiedSet({
      ...state,
      snake: newSnake,
      foods,
      bombs,
      powerUps,
      bonusLife,
      obstacles,
    });
    obstacles = generateObstacles(newStage, occupied);
  }

  let next: GameState = {
    ...state,
    snake: newSnake,
    direction,
    nextDirection: direction,
    score: newScore,
    lives,
    level: newLevel,
    difficultyStage: newStage,
    foods,
    obstacles,
    bombs,
    powerUps,
    bonusLife,
    effects,
    grapesSpawnedThisLevel: grapesSpawned,
    tickCount: state.tickCount + 1,
    lastTickAt: now,
    lastTickInterval: tickInterval,
  };

  const expired = expireEntities(next, now);
  next = { ...next, ...expired };

  const occupied = buildOccupiedSet(next);
  if (next.foods.length < 2) {
    const { food, grapesIncrement } = spawnFood(next, occupied);
    if (food) {
      next.foods = [...next.foods, food];
      next.grapesSpawnedThisLevel += grapesIncrement;
      occupied.add(`${food.position.x},${food.position.y}`);
    }
  }

  const newBomb = trySpawnBomb(next, occupied, now);
  if (newBomb) {
    next.bombs = [...next.bombs, newBomb];
    occupied.add(`${newBomb.position.x},${newBomb.position.y}`);
  }

  const newPowerUp = trySpawnPowerUp(next, occupied, now);
  if (newPowerUp) {
    next.powerUps = [...next.powerUps, newPowerUp];
    occupied.add(`${newPowerUp.position.x},${newPowerUp.position.y}`);
  }

  const newBonus = trySpawnBonusLife(next, occupied, now);
  if (newBonus) {
    next.bonusLife = newBonus;
  }

  next = ensureMinimumFood(next);

  if (now > next.effects.magnetUntil) {
    next.effects = { ...next.effects, magnetUntil: 0 };
  }
  if (now > next.effects.speedCompensatorUntil) {
    next.effects = { ...next.effects, speedCompensatorUntil: 0 };
  }

  return next;
}

export function getTickInterval(state: GameState, now: number): number {
  let base = PLAYER_TICK_MS[state.playerDifficulty];

  if (state.effects.speedCompensatorUntil > now) {
    base = Math.min(base * 1.15, base + 80);
  }

  if (state.playerDifficulty === 'hard') {
    if (state.score >= 1200) base -= 18;
    else if (state.score >= 1000) base -= 10;
    else if (state.score >= 500) base -= 5;
  } else if (state.playerDifficulty === 'medium') {
    if (state.score >= 1200) base -= 12;
    else if (state.score >= 1000) base -= 6;
  } else if (state.score >= 1500) {
    base -= 5;
  }

  const levelBonus =
    state.playerDifficulty === 'easy'
      ? Math.min(2, Math.max(0, Math.floor((state.level - 1) / 3)))
      : Math.min(6, Math.max(0, state.level - 1));

  const minByDifficulty =
    state.playerDifficulty === 'easy' ? 860 :
    state.playerDifficulty === 'medium' ? 400 : 270;

  return Math.max(minByDifficulty, base - levelBonus);
}

export { INITIAL_LIVES, MAX_LIVES };
