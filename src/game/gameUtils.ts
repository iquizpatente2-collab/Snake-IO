import { Direction, DifficultyStage, Position } from '../types/game';
import { GRID_COLS } from '../constants/gameConstants';
import { getActiveGridRows } from '../game/gameLayout';
import { SNAKE_BODY_RADIUS, SNAKE_HEAD_RADIUS } from './movementUtils';

export function positionsEqual(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

export function distance(a: Position, b: Position): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Grid cell for integer-spawned items (food, obstacles) */
export function getGridCell(pos: Position): Position {
  return {
    x: Math.floor(pos.x),
    y: Math.floor(pos.y),
  };
}

export function gridCellEqual(a: Position, b: Position): boolean {
  return Math.floor(a.x) === Math.floor(b.x) && Math.floor(a.y) === Math.floor(b.y);
}

export function isOutOfBounds(pos: Position): boolean {
  return pos.x < 0 || pos.x >= GRID_COLS || pos.y < 0 || pos.y >= getActiveGridRows();
}

/** Rigid arena edges — center must stay inset by snake radius (grid units) */
export function isOutOfBoundsFloat(
  pos: Position,
  radius: number = SNAKE_HEAD_RADIUS,
): boolean {
  const rows = getActiveGridRows();
  return (
    pos.x <= radius ||
    pos.x >= GRID_COLS - radius ||
    pos.y <= radius ||
    pos.y >= rows - radius
  );
}

export function clampToArena(pos: Position, radius: number): Position {
  const rows = getActiveGridRows();
  return {
    x: Math.min(GRID_COLS - radius, Math.max(radius, pos.x)),
    y: Math.min(rows - radius, Math.max(radius, pos.y)),
  };
}

/** Keep every segment circle inside the playfield (rigid walls) */
export function clampSnakeToArena(snake: Position[]): Position[] {
  if (!snake.length) return snake;
  return snake.map((seg, i) =>
    clampToArena(seg, i === 0 ? SNAKE_HEAD_RADIUS : SNAKE_BODY_RADIUS),
  );
}

export function getOppositeDirection(dir: Direction): Direction {
  const map: Record<Direction, Direction> = {
    UP: 'DOWN',
    DOWN: 'UP',
    LEFT: 'RIGHT',
    RIGHT: 'LEFT',
  };
  return map[dir];
}

export function canChangeDirection(current: Direction, next: Direction): boolean {
  return getOppositeDirection(current) !== next;
}

export function getNextHead(head: Position, direction: Direction): Position {
  switch (direction) {
    case 'UP':
      return { x: head.x, y: head.y - 1 };
    case 'DOWN':
      return { x: head.x, y: head.y + 1 };
    case 'LEFT':
      return { x: head.x - 1, y: head.y };
    case 'RIGHT':
      return { x: head.x + 1, y: head.y };
  }
}

export function getDifficultyStage(score: number): DifficultyStage {
  if (score >= 1200) return 'extreme';
  if (score >= 1000) return 'hard';
  if (score >= 500) return 'medium';
  return 'easy';
}

export function getLevelFromScore(score: number): number {
  return Math.floor(score / 100) + 1;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getAllOccupied(positions: Position[]): Set<string> {
  return new Set(positions.map((p) => `${p.x},${p.y}`));
}

export function isOccupied(
  pos: Position,
  occupied: Set<string>,
): boolean {
  return occupied.has(`${pos.x},${pos.y}`);
}

export function getRandomEmptyPosition(occupied: Set<string>): Position | null {
  const empty: Position[] = [];
  for (let y = 0; y < getActiveGridRows(); y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      if (!occupied.has(`${x},${y}`)) {
        empty.push({ x, y });
      }
    }
  }
  if (empty.length === 0) return null;
  return empty[Math.floor(Math.random() * empty.length)];
}

export function clampScore(score: number): number {
  return Math.max(0, score);
}

export function shortenSnake(snake: Position[], removeCount: number): Position[] {
  const minLength = 3;
  const newLength = Math.max(minLength, snake.length - removeCount);
  return snake.slice(0, newLength);
}

export function getMagnetPullDirection(
  head: Position,
  foodPos: Position,
): Direction | null {
  const dx = foodPos.x - head.x;
  const dy = foodPos.y - head.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'RIGHT' : 'LEFT';
  }
  if (dy !== 0) {
    return dy > 0 ? 'DOWN' : 'UP';
  }
  return null;
}
