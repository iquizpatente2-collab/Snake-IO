import { DifficultyStage, FoodType, PlayerDifficulty } from '../types/game';

export const GRID_COLS = 14;
export const GRID_ROWS = 18;

export const INITIAL_LIVES = 3;
export const MAX_LIVES = 3;
export const SCORE_PER_LEVEL = 100;
export const LIFE_PENALTY_SCORE = 200;
export const SEGMENTS_LOST_ON_DEATH = 3;

export const STAGE_THRESHOLDS = {
  medium: 500,
  hard: 1000,
  extreme: 1200,
} as const;

export const FOOD_SCORES: Record<FoodType, number> = {
  apple: 10,
  banana: 20,
  grapes: 30,
};

export const FOOD_EMOJI: Record<FoodType, string> = {
  apple: '🍎',
  banana: '🍌',
  grapes: '🍇',
};

export const MAX_GRAPES_PER_LEVEL = 2;
export const BOMB_LIFETIME_MS = 15000;
export const BONUS_LIFE_DURATION_MS = 8000;
export const POWERUP_LIFETIME_MS = 12000;

export const POWERUP_EMOJI = {
  magnet: '🧲',
  speedCompensator: '⚡',
  shield: '🛡️',
} as const;

export const EFFECT_DURATION_MS = {
  magnet: 6000,
  speedCompensator: 5000,
  shield: 8000,
} as const;

export const TICK_MS: Record<DifficultyStage, number> = {
  easy: 260,
  medium: 190,
  hard: 140,
  extreme: 110,
};

/** Continuous movement speed (grid cells per second) */
export const SNAKE_SPEED_CPS: Record<PlayerDifficulty, number> = {
  easy: 3.8,
  medium: 5.2,
  hard: 7.0,
};

/** Legacy tick ms kept for saved-game compatibility */
export const PLAYER_TICK_MS: Record<PlayerDifficulty, number> = {
  easy: 920,
  medium: 480,
  hard: 320,
};

export const PLAYER_DIFFICULTY_LABELS: Record<PlayerDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export const OBSTACLE_COUNT: Record<DifficultyStage, number> = {
  easy: 2,
  medium: 5,
  hard: 9,
  extreme: 13,
};

export const PLAYER_OBSTACLE_COUNT: Record<PlayerDifficulty, number> = {
  easy: 1,
  medium: 4,
  hard: 8,
};

export const BOMB_SPAWN_CHANCE = 0.012;
export const POWERUP_SPAWN_CHANCE = 0.008;
export const BONUS_LIFE_SPAWN_CHANCE = 0.006;

export const SNAKE_SKIN_COLORS = [
  { id: 'neon-green', label: 'Neon Green', head: '#39ff14', body: '#1a8f0a', glow: '#39ff1444' },
  { id: 'electric-blue', label: 'Electric Blue', head: '#00d4ff', body: '#0066aa', glow: '#00d4ff44' },
  { id: 'royal-purple', label: 'Royal Purple', head: '#bf5fff', body: '#6b21a8', glow: '#bf5fff44' },
  { id: 'sunset-orange', label: 'Sunset Orange', head: '#ff6b35', body: '#c2410c', glow: '#ff6b3544' },
  { id: 'hot-pink', label: 'Hot Pink', head: '#ff1493', body: '#be185d', glow: '#ff149344' },
  { id: 'gold', label: 'Gold', head: '#ffd700', body: '#b8860b', glow: '#ffd70044' },
] as const;

export const GAME_RULES = [
  '🎮 Swipe or use D-pad to move your snake',
  '❤️ You start with 3 lives',
  '🍎 Apple = 10 pts | 🍌 Banana = 20 pts | 🍇 Grapes = 30 pts (very rare!)',
  '📈 Level up every 100 points',
  '🔥 Pick Easy / Medium / Hard in Settings before you play',
  '🔥 Score 500+ speeds up slightly | 1000+ harder | 1200+ extreme',
  '💔 Losing a life costs 200 score & shortens your snake',
  '💎 Bonus life blinks for 8 sec — grab it if you have 1-2 lives!',
  '🧲 Magnet pulls food | ⚡ Speed compensator slows you | 🛡️ Shield blocks 1 hit',
  '💣 Bombs appear randomly & vanish after 15 seconds — avoid them!',
  '🧱 Obstacles block your path — plan your route carefully',
  '⏸️ Pause anytime — your game saves automatically for resume',
];
