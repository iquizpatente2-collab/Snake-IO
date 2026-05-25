import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Line, G } from 'react-native-svg';
import { Position, Direction } from '../types/game';
import { useBoardLayout } from '../context/BoardLayoutContext';
import { SNAKE_SKIN_COLORS } from '../constants/gameConstants';
import { SEGMENT_SPACING, SNAKE_BODY_RADIUS, SNAKE_HEAD_RADIUS } from '../game/movementUtils';
import { CustomSnakeHead } from './CustomSnakeHead';
import { SnakeTongueImage } from './SnakeTongueImage';

interface Props {
  snake: Position[];
  skinColorId: string;
  customHeadUri: string | null;
  direction: Direction;
}

function eyeOffset(dir: Direction, r: number): { ex1: number; ey1: number; ex2: number; ey2: number } {
  const d = r * 0.35;
  switch (dir) {
    case 'UP':
      return { ex1: -d, ey1: -d * 0.5, ex2: d, ey2: -d * 0.5 };
    case 'DOWN':
      return { ex1: -d, ey1: d * 0.5, ex2: d, ey2: d * 0.5 };
    case 'LEFT':
      return { ex1: -d * 0.5, ey1: -d, ex2: -d * 0.5, ey2: d };
    case 'RIGHT':
      return { ex1: d * 0.5, ey1: -d, ex2: d * 0.5, ey2: d };
  }
}

export const GameCanvas = memo(function GameCanvas({
  snake,
  skinColorId,
  customHeadUri,
  direction,
}: Props) {
  const { cellSize, boardWidth, boardHeight } = useBoardLayout();
  const skin = SNAKE_SKIN_COLORS.find((s) => s.id === skinColorId) ?? SNAKE_SKIN_COLORS[0];

  if (!snake.length || cellSize <= 0) {
    return null;
  }

  const bodyR = SNAKE_BODY_RADIUS * cellSize;
  const headR = SNAKE_HEAD_RADIUS * cellSize;
  const hasCustomPhoto = !!customHeadUri;

  const points = snake.map((s) => ({
    px: s.x * cellSize,
    py: s.y * cellSize,
  }));

  const head = points[0];

  return (
    <View style={[styles.layer, { width: boardWidth, height: boardHeight }]} pointerEvents="none">
      <Svg width={boardWidth} height={boardHeight} style={styles.svg}>
        {points.length > 1 && (
          <Line
            x1={points[0].px}
            y1={points[0].py}
            x2={points[1].px}
            y2={points[1].py}
            stroke={skin.body}
            strokeWidth={bodyR * 1.6}
            strokeLinecap="round"
          />
        )}
        {points.slice(1).map((p, i) => {
          const next = points[i + 2];
          if (!next) return null;
          return (
            <Line
              key={`link-${i}`}
              x1={p.px}
              y1={p.py}
              x2={next.px}
              y2={next.py}
              stroke={skin.body}
              strokeWidth={bodyR * 1.6}
              strokeLinecap="round"
            />
          );
        })}

        {points.slice(1).map((p, i) => (
          <Circle
            key={`body-${i}`}
            cx={p.px}
            cy={p.py}
            r={bodyR}
            fill={skin.body}
            opacity={1 - ((i + 1) / snake.length) * 0.28}
          />
        ))}

        {!hasCustomPhoto && (
          <G>
            <Circle cx={head.px} cy={head.py} r={headR} fill={skin.head} />
            {(() => {
              const { ex1, ey1, ex2, ey2 } = eyeOffset(direction, headR);
              return (
                <>
                  <Circle cx={head.px + ex1} cy={head.py + ey1} r={headR * 0.18} fill="#fff" />
                  <Circle cx={head.px + ex2} cy={head.py + ey2} r={headR * 0.18} fill="#fff" />
                  <Circle cx={head.px + ex1} cy={head.py + ey1} r={headR * 0.08} fill="#111" />
                  <Circle cx={head.px + ex2} cy={head.py + ey2} r={headR * 0.08} fill="#111" />
                </>
              );
            })()}
          </G>
        )}
      </Svg>

      {hasCustomPhoto && head && (
        <View
          style={[
            styles.headOverlay,
            {
              left: head.px - headR,
              top: head.py - headR,
              width: headR * 2,
              height: headR * 2,
            },
          ]}
        >
          <CustomSnakeHead
            uri={customHeadUri}
            size={headR * 2}
            skinColor={skin.body}
            variant="game"
            showPhoto
            direction={direction}
          />
        </View>
      )}

      {head && (
        <TongueAtHead
          direction={direction}
          headPx={head.px}
          headPy={head.py}
          headR={headR}
        />
      )}
    </View>
  );
});

function TongueAtHead({
  direction,
  headPx,
  headPy,
  headR,
}: {
  direction: Direction;
  headPx: number;
  headPy: number;
  headR: number;
}) {
  const size = Math.max(12, Math.round(headR * 1.05));
  const gap = headR * 0.45;
  const tongueH = size * 0.78;

  let left = headPx - size / 2;
  let top = headPy - tongueH / 2;

  switch (direction) {
    case 'RIGHT':
      left = headPx + gap;
      break;
    case 'LEFT':
      left = headPx - gap - size;
      break;
    case 'UP':
      top = headPy - gap - tongueH;
      break;
    case 'DOWN':
      top = headPy + gap;
      break;
  }

  return (
    <SnakeTongueImage
      direction={direction}
      size={size}
      style={{
        position: 'absolute',
        left,
        top,
        zIndex: 55,
      }}
    />
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 40,
  },
  svg: {
    backgroundColor: 'transparent',
  },
  headOverlay: {
    position: 'absolute',
    zIndex: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
