import { GRID_ROWS as DEFAULT_GRID_ROWS } from '../constants/gameConstants';

let activeGridRows = DEFAULT_GRID_ROWS;

export function setActiveGridRows(rows: number): void {
  activeGridRows = Math.max(12, Math.min(32, rows));
}

export function getActiveGridRows(): number {
  return activeGridRows;
}
