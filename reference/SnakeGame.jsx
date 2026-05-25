/**
 * Web reference implementation (React + Canvas) matching the Cursor movement prompt.
 * The production app uses React Native — see src/game/continuousMovement.ts and
 * src/components/GameCanvas.tsx for the ported engine with full game features.
 */
import React, { useEffect, useRef, useState, useCallback } from 'react';

const SEGMENT_SPACING = 14;
const BASE_SPEED = 150;
const MAX_QUEUE = 2;
const SELF_MIN_INDEX = 4;

function dirToVel(dir, speed = BASE_SPEED) {
  switch (dir) {
    case 'UP':
      return { x: 0, y: -speed };
    case 'DOWN':
      return { x: 0, y: speed };
    case 'LEFT':
      return { x: -speed, y: 0 };
    case 'RIGHT':
      return { x: speed, y: 0 };
    default:
      return { x: speed, y: 0 };
  }
}

function canTurn(from, to) {
  const opp = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };
  return opp[from] !== to;
}

export default function SnakeGame() {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [running, setRunning] = useState(false);

  const gameRef = useRef({
    snake: [],
    velocity: { x: BASE_SPEED, y: 0 },
    pendingVelocity: { x: BASE_SPEED, y: 0 },
    inputQueue: [],
    food: { x: 0, y: 0 },
    score: 0,
    running: false,
    lastTimestamp: 0,
    direction: 'RIGHT',
  });

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  const spawnFood = useCallback((canvas) => {
    const g = gameRef.current;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    g.food = {
      x: SEGMENT_SPACING + Math.random() * (w - SEGMENT_SPACING * 2),
      y: SEGMENT_SPACING + Math.random() * (h - SEGMENT_SPACING * 2),
    };
  }, []);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const cx = w / 2;
    const cy = h / 2;
    gameRef.current = {
      snake: [
        { x: cx, y: cy },
        { x: cx - SEGMENT_SPACING, y: cy },
        { x: cx - SEGMENT_SPACING * 2, y: cy },
      ],
      velocity: { x: BASE_SPEED, y: 0 },
      pendingVelocity: { x: BASE_SPEED, y: 0 },
      inputQueue: [],
      food: { x: 0, y: 0 },
      score: 0,
      running: true,
      lastTimestamp: 0,
      direction: 'RIGHT',
    };
    spawnFood(canvas);
    setScore(0);
    setGameOver(false);
    setRunning(true);
  }, [spawnFood]);

  const queueDirection = useCallback((dir) => {
    const g = gameRef.current;
    if (!g.running) return;
    const q = g.inputQueue;
    const active = q.length ? q[q.length - 1] : g.direction;
    if (!canTurn(active, dir)) return;
    if (q.length >= MAX_QUEUE) return;
    if (q[q.length - 1] === dir) return;
    q.push(dir);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const map = {
        ArrowUp: 'UP',
        ArrowDown: 'DOWN',
        ArrowLeft: 'LEFT',
        ArrowRight: 'RIGHT',
        w: 'UP',
        W: 'UP',
        s: 'DOWN',
        S: 'DOWN',
        a: 'LEFT',
        A: 'LEFT',
        d: 'RIGHT',
        D: 'RIGHT',
      };
      const dir = map[e.key];
      if (dir) {
        e.preventDefault();
        queueDirection(dir);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [queueDirection]);

  useEffect(() => {
    resizeCanvas();
    const ro = new ResizeObserver(() => resizeCanvas());
    if (canvasRef.current?.parentElement) {
      ro.observe(canvasRef.current.parentElement);
    }
    return () => ro.disconnect();
  }, [resizeCanvas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const followLeader = (snake) => {
      for (let i = 1; i < snake.length; i++) {
        const leader = snake[i - 1];
        const seg = snake[i];
        const dx = leader.x - seg.x;
        const dy = leader.y - seg.y;
        const dist = Math.hypot(dx, dy);
        if (dist > SEGMENT_SPACING) {
          const t = (dist - SEGMENT_SPACING) / dist;
          seg.x += dx * t;
          seg.y += dy * t;
        }
      }
    };

    const draw = (ctx, g, w, h) => {
      ctx.fillStyle = '#0d0d0d';
      ctx.fillRect(0, 0, w, h);

      ctx.font = '16px monospace';
      ctx.fillStyle = '#39ff14';
      ctx.fillText(`Score: ${g.score}`, 12, 24);

      const r = SEGMENT_SPACING / 2;
      if (g.snake.length > 1) {
        ctx.strokeStyle = '#1a8f0a';
        ctx.lineWidth = r * 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(g.snake[0].x, g.snake[0].y);
        for (let i = 1; i < g.snake.length; i++) {
          ctx.lineTo(g.snake[i].x, g.snake[i].y);
        }
        ctx.stroke();
      }

      for (let i = g.snake.length - 1; i > 0; i--) {
        ctx.fillStyle = '#1a8f0a';
        ctx.beginPath();
        ctx.arc(g.snake[i].x, g.snake[i].y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      const head = g.snake[0];
      ctx.fillStyle = '#39ff14';
      ctx.beginPath();
      ctx.arc(head.x, head.y, r * 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff2b2b';
      ctx.beginPath();
      ctx.arc(g.food.x, g.food.y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const loop = (timestamp) => {
      const g = gameRef.current;
      const ctx = canvas.getContext('2d');
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;

      if (g.running) {
        if (!g.lastTimestamp) g.lastTimestamp = timestamp;
        let delta = (timestamp - g.lastTimestamp) / 1000;
        g.lastTimestamp = timestamp;
        delta = Math.min(delta, 0.05);

        if (g.inputQueue.length) {
          const next = g.inputQueue.shift();
          if (canTurn(g.direction, next)) {
            g.direction = next;
            g.pendingVelocity = dirToVel(next);
          }
        }
        g.velocity = { ...g.pendingVelocity };

        const head = g.snake[0];
        head.x += g.velocity.x * delta;
        head.y += g.velocity.y * delta;
        followLeader(g.snake);

        const hr = SEGMENT_SPACING * 0.575;
        const fr = SEGMENT_SPACING / 2;
        if (head.x < hr || head.y < hr || head.x > w - hr || head.y > h - hr) {
          g.running = false;
          setGameOver(true);
          setRunning(false);
        }

        for (let i = SELF_MIN_INDEX; i < g.snake.length; i++) {
          const d = Math.hypot(head.x - g.snake[i].x, head.y - g.snake[i].y);
          if (d < SEGMENT_SPACING * 0.8) {
            g.running = false;
            setGameOver(true);
            setRunning(false);
            break;
          }
        }

        const fd = Math.hypot(head.x - g.food.x, head.y - g.food.y);
        if (fd < hr + fr) {
          const tail = g.snake[g.snake.length - 1];
          g.snake.push({ x: tail.x, y: tail.y });
          g.score += 10;
          setScore(g.score);
          spawnFood(canvas);
        }
      }

      draw(ctx, g, w, h);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [spawnFood]);

  const onPointer = (dir) => (e) => {
    e.preventDefault();
    queueDirection(dir);
  };

  return (
    <div className="flex flex-col h-full bg-black select-none">
      <div className="flex-1 relative min-h-0">
        <canvas ref={canvasRef} className="w-full h-full block touch-none" />
        {!running && !gameOver && (
          <button
            type="button"
            className="absolute inset-0 m-auto h-12 w-40 rounded-lg bg-lime-400 text-black font-bold"
            onClick={resetGame}
          >
            Start
          </button>
        )}
        {gameOver && (
          <button
            type="button"
            className="absolute inset-0 m-auto h-12 w-40 rounded-lg bg-lime-400 text-black font-bold"
            onClick={resetGame}
          >
            Play Again
          </button>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 p-4 touch-none" style={{ touchAction: 'none' }}>
        <div />
        <button
          type="button"
          className="h-16 w-16 mx-auto rounded-xl bg-zinc-800 text-lime-400 text-xl active:scale-95"
          style={{ minWidth: 64, minHeight: 64, userSelect: 'none' }}
          onPointerDown={onPointer('UP')}
        >
          ▲
        </button>
        <div />
        <button
          type="button"
          className="h-16 w-16 mx-auto rounded-xl bg-zinc-800 text-lime-400 text-xl active:scale-95"
          style={{ minWidth: 64, minHeight: 64, userSelect: 'none' }}
          onPointerDown={onPointer('LEFT')}
        >
          ◀
        </button>
        <div />
        <button
          type="button"
          className="h-16 w-16 mx-auto rounded-xl bg-zinc-800 text-lime-400 text-xl active:scale-95"
          style={{ minWidth: 64, minHeight: 64, userSelect: 'none' }}
          onPointerDown={onPointer('RIGHT')}
        >
          ▶
        </button>
        <div />
        <button
          type="button"
          className="h-16 w-16 mx-auto rounded-xl bg-zinc-800 text-lime-400 text-xl active:scale-95"
          style={{ minWidth: 64, minHeight: 64, userSelect: 'none' }}
          onPointerDown={onPointer('DOWN')}
        >
          ▼
        </button>
        <div />
      </div>
    </div>
  );
}
