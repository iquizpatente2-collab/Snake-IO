import { Direction, Velocity } from '../types/game';
import { SNAKE_SPEED_CPS } from '../constants/gameConstants';
import { PlayerDifficulty } from '../types/game';

export const SEGMENT_SPACING = 0.92;
/** Grid-space radius of body circles (matches GameCanvas) */
export const SNAKE_BODY_RADIUS = SEGMENT_SPACING / 2;
/** Head is drawn slightly larger than body segments */
export const SNAKE_HEAD_RADIUS = SNAKE_BODY_RADIUS * 1.15;
export const MAX_INPUT_QUEUE = 2;
export const SELF_COLLIDE_MIN_INDEX = 4;
export const SELF_COLLIDE_FACTOR = 0.8;

export function directionToVelocity(dir: Direction, speedCps: number): Velocity {
  switch (dir) {
    case 'UP':
      return { x: 0, y: -speedCps };
    case 'DOWN':
      return { x: 0, y: speedCps };
    case 'LEFT':
      return { x: -speedCps, y: 0 };
    case 'RIGHT':
      return { x: speedCps, y: 0 };
  }
}

export function velocityToDirection(v: Velocity): Direction {
  if (Math.abs(v.x) > Math.abs(v.y)) {
    return v.x >= 0 ? 'RIGHT' : 'LEFT';
  }
  return v.y >= 0 ? 'DOWN' : 'UP';
}

export function defaultSpeed(difficulty: PlayerDifficulty): number {
  return SNAKE_SPEED_CPS[difficulty];
}
