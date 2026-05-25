export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type DifficultyStage = 'easy' | 'medium' | 'hard' | 'extreme';

/** Player-chosen difficulty in Settings (Easy / Medium / Hard) */
export type PlayerDifficulty = 'easy' | 'medium' | 'hard';

export type FoodType = 'apple' | 'banana' | 'grapes';

export type PowerUpType = 'magnet' | 'speedCompensator' | 'shield';

export interface Position {
  x: number;
  y: number;
}

export interface Velocity {
  x: number;
  y: number;
}

export interface FoodItem {
  id: string;
  type: FoodType;
  position: Position;
}

export interface Obstacle {
  id: string;
  position: Position;
  variant: number;
}

export interface Bomb {
  id: string;
  position: Position;
  spawnedAt: number;
}

export interface PowerUp {
  id: string;
  type: PowerUpType;
  position: Position;
  spawnedAt: number;
}

export interface BonusLife {
  id: string;
  position: Position;
  spawnedAt: number;
  expiresAt: number;
}

export interface ActiveEffects {
  magnetUntil: number;
  speedCompensatorUntil: number;
  shield: boolean;
}

export interface GameState {
  snake: Position[];
  direction: Direction;
  nextDirection: Direction;
  /** Cells per second — applied at frame start only */
  velocity: Velocity;
  /** Up to 2 pending turns (dequeued one per frame) */
  inputQueue: Direction[];
  score: number;
  /** Highest score reached this run (for high-score table — not reduced by death penalty) */
  peakScore: number;
  lives: number;
  level: number;
  difficultyStage: DifficultyStage;
  foods: FoodItem[];
  obstacles: Obstacle[];
  bombs: Bomb[];
  powerUps: PowerUp[];
  bonusLife: BonusLife | null;
  effects: ActiveEffects;
  grapesSpawnedThisLevel: number;
  status: 'playing' | 'paused' | 'gameover' | 'victory';
  tickCount: number;
  lastTickAt: number;
  lastTickInterval: number;
  playerDifficulty: PlayerDifficulty;
}

export interface PlayerSettings {
  snakeSkinColor: string;
  customHeadUri: string | null;
  customHeadVersion: number;
  playerName: string;
  gamesPlayed: number;
  soundEnabled: boolean;
  difficulty: PlayerDifficulty;
}

export interface HighScoreEntry {
  name: string;
  score: number;
  level: number;
  date: string;
}

export interface SavedGame {
  gameState: GameState;
  settings: PlayerSettings;
  savedAt: string;
}

export type AppScreen =
  | 'splash'
  | 'rules'
  | 'playerName'
  | 'customHeadSetup'
  | 'menu'
  | 'game'
  | 'gameOver'
  | 'highScores'
  | 'settings';
