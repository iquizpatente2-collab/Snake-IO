import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { GameState } from '../types/game';
import { GameAction } from '../game/gameReducer';
import { BOMB_LIFETIME_MS } from '../constants/gameConstants';

const AUTO_SAVE_INTERVAL_MS = 15000;
const MAX_DELTA_MS = 50;

function scheduleFrame(callback: (timestamp: number) => void): number {
  if (typeof globalThis.requestAnimationFrame === 'function') {
    return globalThis.requestAnimationFrame(callback);
  }
  return setTimeout(() => callback(Date.now()), 16) as unknown as number;
}

function cancelFrame(id: number): void {
  if (typeof globalThis.cancelAnimationFrame === 'function') {
    globalThis.cancelAnimationFrame(id);
  } else {
    clearTimeout(id);
  }
}

export function useGameLoop(
  state: GameState,
  dispatch: React.Dispatch<GameAction>,
  onAutoSave: (state: GameState) => void,
) {
  const stateRef = useRef(state);
  stateRef.current = state;

  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  const onAutoSaveRef = useRef(onAutoSave);
  onAutoSaveRef.current = onAutoSave;

  useEffect(() => {
    if (state.status !== 'playing') return;

    let cancelled = false;
    let rafId = 0;
    let lastTs = 0;
    let lastAutoSave = Date.now();
    let lastExpireCheck = 0;

    const loop = (timestamp: number) => {
      if (cancelled) return;

      if (lastTs === 0) {
        lastTs = timestamp;
      }

      const deltaMs = Math.min(timestamp - lastTs, MAX_DELTA_MS);
      lastTs = timestamp;

      if (deltaMs > 0) {
        const now = Date.now();
        dispatchRef.current({ type: 'FRAME', now, deltaMs });

        if (now - lastExpireCheck >= 500) {
          lastExpireCheck = now;
          const s = stateRef.current;
          const needsExpire =
            s.bombs.some((b) => now - b.spawnedAt >= BOMB_LIFETIME_MS) ||
            (s.bonusLife && now >= s.bonusLife.expiresAt);
          if (needsExpire) {
            dispatchRef.current({ type: 'FRAME', now, deltaMs: 0 });
          }
        }

        if (now - lastAutoSave >= AUTO_SAVE_INTERVAL_MS) {
          lastAutoSave = now;
          const s = stateRef.current;
          if (s.status === 'playing') {
            onAutoSaveRef.current(s);
          }
        }
      }

      rafId = scheduleFrame(loop);
    };

    rafId = scheduleFrame(loop);

    return () => {
      cancelled = true;
      cancelFrame(rafId);
    };
  }, [state.status]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (next === 'background' || next === 'inactive') {
        if (stateRef.current.status === 'playing') {
          dispatchRef.current({ type: 'PAUSE' });
          onAutoSaveRef.current({ ...stateRef.current, status: 'paused' });
        }
      }
    });
    return () => sub.remove();
  }, []);
}
