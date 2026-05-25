import { Direction, GameState, Position } from '../types/game';
import {
  EFFECT_DURATION_MS,
  LIFE_PENALTY_SCORE,
  MAX_LIVES,
  SEGMENTS_LOST_ON_DEATH,
} from '../constants/gameConstants';
import {
  canChangeDirection,
  clampScore,
  getDifficultyStage,
  getGridCell,
  getLevelFromScore,
  getMagnetPullDirection,
  gridCellEqual,
  isOutOfBoundsFloat,
  clampSnakeToArena,
  distance,
  shortenSnake,
} from './gameUtils';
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
  SEGMENT_SPACING,
  SELF_COLLIDE_FACTOR,
  SELF_COLLIDE_MIN_INDEX,
  directionToVelocity,
  velocityToDirection,
} from './movementUtils';
import { SNAKE_SPEED_CPS } from '../constants/gameConstants';

const PICKUP_RADIUS = 0.55;

export function getSnakeSpeedCps(state: GameState, now: number): number {
  let speed = SNAKE_SPEED_CPS[state.playerDifficulty];

  if (state.effects.speedCompensatorUntil > now) {
    speed *= 0.72;
  }

  if (state.playerDifficulty === 'hard' && state.score >= 500) {
    speed *= 1.08;
  } else if (state.playerDifficulty === 'medium' && state.score >= 800) {
    speed *= 1.05;
  }

  return speed;
}

/** Apply one queued turn at frame start — never mid-frame */
function applyInputQueue(state: GameState): {
  direction: Direction;
  velocity: GameState['velocity'];
  inputQueue: Direction[];
} {
  const queue = [...(state.inputQueue ?? [])];
  let direction = state.direction;

  if (queue.length > 0) {
    const next = queue.shift()!;
    if (canChangeDirection(direction, next)) {
      direction = next;
    }
  }

  const speed = getSnakeSpeedCps(state, Date.now());
  const velocity = directionToVelocity(direction, speed);

  return { direction, velocity, inputQueue: queue };
}

/** Follow-the-leader: each segment snaps behind the one in front */
function followLeader(snake: Position[]): Position[] {
  const out = snake.map((s) => ({ ...s }));

  for (let i = 1; i < out.length; i++) {
    const leader = out[i - 1];
    const seg = out[i];
    const dx = leader.x - seg.x;
    const dy = leader.y - seg.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 1e-6) {
      seg.x = leader.x - SEGMENT_SPACING;
      seg.y = leader.y;
      continue;
    }

    if (dist > SEGMENT_SPACING) {
      const t = (dist - SEGMENT_SPACING) / dist;
      seg.x += dx * t;
      seg.y += dy * t;
    }
  }

  return out;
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

function handleDeath(state: GameState): GameState {
  const newLives = state.lives - 1;
  const newScore = clampScore(state.score - LIFE_PENALTY_SCORE);
  const peakScore = Math.max(state.peakScore ?? 0, state.score);
  const newSnake = shortenSnake(state.snake, SEGMENTS_LOST_ON_DEATH);
  const speed = SNAKE_SPEED_CPS[state.playerDifficulty];

  if (newLives <= 0) {
    return {
      ...state,
      lives: 0,
      score: newScore,
      peakScore,
      snake: newSnake,
      status: 'gameover',
      effects: { magnetUntil: 0, speedCompensatorUntil: 0, shield: false },
      inputQueue: [],
      velocity: { x: speed, y: 0 },
    };
  }

  const resetSnake = newSnake.length >= 3 ? newSnake : createInitialSnake();

  return {
    ...state,
    lives: newLives,
    score: newScore,
    peakScore,
    snake: resetSnake,
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    velocity: { x: speed, y: 0 },
    inputQueue: [],
    effects: { magnetUntil: 0, speedCompensatorUntil: 0, shield: false },
    bombs: [],
    bonusLife: null,
  };
}

function foodCenter(food: { position: Position }): Position {
  return { x: food.position.x + 0.5, y: food.position.y + 0.5 };
}

function checkCollisions(
  head: Position,
  snake: Position[],
  state: GameState,
): 'none' | 'wall' | 'self' | 'obstacle' | 'bomb' {
  if (isOutOfBoundsFloat(head)) return 'wall';

  const cell = getGridCell(head);

  if (state.obstacles.some((o) => gridCellEqual(o.position, cell))) {
    return 'obstacle';
  }

  if (state.bombs.some((b) => gridCellEqual(b.position, cell))) {
    return 'bomb';
  }

  const threshold = SEGMENT_SPACING * SELF_COLLIDE_FACTOR;
  for (let i = SELF_COLLIDE_MIN_INDEX; i < snake.length; i++) {
    if (distance(head, snake[i]) < threshold) {
      return 'self';
    }
  }

  return 'none';
}

function runEntitySpawns(state: GameState, now: number): GameState {
  let next = { ...state };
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
  }

  const newPowerUp = trySpawnPowerUp(next, occupied, now);
  if (newPowerUp) {
    next.powerUps = [...next.powerUps, newPowerUp];
  }

  const newBonus = trySpawnBonusLife(next, occupied, now);
  if (newBonus) {
    next.bonusLife = newBonus;
  }

  return ensureMinimumFood(next);
}

export function processContinuousFrame(
  state: GameState,
  now: number,
  deltaMs: number,
): GameState {
  if (state.status !== 'playing') return state;

  const dt = Math.min(deltaMs / 1000, 0.05);

  const { direction, velocity, inputQueue } = applyInputQueue(state);
  let working = { ...state, direction, velocity, inputQueue };

  if (working.effects.magnetUntil > now && working.foods.length > 0) {
    const head = working.snake[0];
    const nearest = working.foods.reduce((best, food) => {
      const fc = foodCenter(food);
      return distance(head, fc) < distance(head, foodCenter(best)) ? food : best;
    });
    const pullDir = getMagnetPullDirection(getGridCell(head), nearest.position);
    if (pullDir && canChangeDirection(working.direction, pullDir)) {
      const speed = getSnakeSpeedCps(working, now);
      working = {
        ...working,
        direction: pullDir,
        velocity: directionToVelocity(pullDir, speed),
      };
    }
  }

  const head = working.snake[0];
  if (!head) return state;

  const vx = working.velocity.x;
  const vy = working.velocity.y;

  const newHead: Position = {
    x: head.x + vx * dt,
    y: head.y + vy * dt,
  };

  let snake: Position[] = [newHead, ...working.snake.slice(1).map((s) => ({ ...s }))];
  snake = followLeader(snake);

  const collision = checkCollisions(snake[0], snake, working);

  if (collision === 'wall' || collision === 'self') {
    return handleDeath(state);
  }

  snake = clampSnakeToArena(snake);
  const headPos = snake[0];

  let shieldUsed = false;
  if (collision === 'obstacle' || collision === 'bomb') {
    if (working.effects.shield) {
      shieldUsed = true;
    } else {
      return handleDeath(state);
    }
  }

  let newScore = working.score;
  let peakScore = working.peakScore ?? working.score;
  let foods = [...working.foods];
  let grapesSpawned = working.grapesSpawnedThisLevel;
  let powerUps = [...working.powerUps];
  let bombs = [...working.bombs];
  let bonusLife = working.bonusLife;
  let effects = {
    ...working.effects,
    shield: shieldUsed ? false : working.effects.shield,
  };
  let lives = working.lives;

  const eatenFoodIndex = foods.findIndex(
    (f) => distance(headPos, foodCenter(f)) < PICKUP_RADIUS,
  );
  if (eatenFoodIndex >= 0) {
    const eaten = foods[eatenFoodIndex];
    const points = eaten.type === 'apple' ? 10 : eaten.type === 'banana' ? 20 : 30;
    newScore += points;
    foods.splice(eatenFoodIndex, 1);
    const tail = snake[snake.length - 1];
    snake = [...snake, { x: tail.x, y: tail.y }];
  }

  const powerUpIndex = powerUps.findIndex(
    (p) => distance(headPos, foodCenter(p)) < PICKUP_RADIUS,
  );
  if (powerUpIndex >= 0) {
    effects = applyPowerUp(working, powerUps[powerUpIndex].type, now);
    powerUps.splice(powerUpIndex, 1);
  }

  if (bonusLife && distance(headPos, foodCenter(bonusLife)) < PICKUP_RADIUS) {
    if (lives < MAX_LIVES) {
      lives = Math.min(MAX_LIVES, lives + 1);
    }
    bonusLife = null;
  }

  bombs = bombs.filter((b) => distance(headPos, foodCenter(b)) >= PICKUP_RADIUS);

  const newLevel = getLevelFromScore(newScore);
  const newStage = getDifficultyStage(newScore);
  let obstacles = working.obstacles;

  if (newLevel !== working.level) {
    grapesSpawned = 0;
    const occupied = buildOccupiedSet({
      ...working,
      snake,
      foods,
      bombs,
      powerUps,
      bonusLife,
      obstacles,
    });
    obstacles = generateObstacles(newStage, occupied);
  }

  const speed = getSnakeSpeedCps(working, now);
  let next: GameState = {
    ...working,
    snake,
    direction: working.direction,
    nextDirection: working.direction,
    velocity: working.velocity,
    inputQueue: working.inputQueue,
    score: newScore,
    peakScore,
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
    tickCount: working.tickCount + 1,
    lastTickAt: now,
    lastTickInterval: Math.round(1000 / speed),
  };

  if (working.tickCount % 45 === 0) {
    next = runEntitySpawns(next, now);
  }

  const expired = expireEntities(next, now);
  next = { ...next, ...expired };

  if (now > next.effects.magnetUntil) {
    next.effects = { ...next.effects, magnetUntil: 0 };
  }
  if (now > next.effects.speedCompensatorUntil) {
    next.effects = { ...next.effects, speedCompensatorUntil: 0 };
  }

  return next;
}

export function normalizeLoadedState(state: GameState): GameState {
  const snake = (state.snake ?? []).map((s, i) => {
    const isCentered = Math.abs(s.x % 1 - 0.5) < 0.01 && Math.abs(s.y % 1 - 0.5) < 0.01;
    if (isCentered) return { x: s.x, y: s.y };
    return { x: s.x + 0.5, y: s.y + 0.5 };
  });

  const direction = state.direction ?? 'RIGHT';
  const speed = SNAKE_SPEED_CPS[state.playerDifficulty ?? 'easy'];

  return {
    ...state,
    snake: snake.length >= 3 ? snake : createInitialSnake(),
    direction,
    nextDirection: state.nextDirection ?? direction,
    velocity: state.velocity ?? directionToVelocity(direction, speed),
    inputQueue: state.inputQueue ?? [],
    peakScore: Math.max(state.peakScore ?? 0, state.score ?? 0),
  };
}

export { velocityToDirection };
