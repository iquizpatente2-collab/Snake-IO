import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Position, Direction } from '../types/game';
import { useBoardLayout } from '../context/BoardLayoutContext';
import { SNAKE_SKIN_COLORS } from '../constants/gameConstants';
import { CustomSnakeHead } from './CustomSnakeHead';

interface Props {
  snake: Position[];
  skinColorId: string;
  customHeadUri: string | null;
  direction: Direction;
  tickCount?: number;
  moveDuration?: number;
  isPlaying?: boolean;
}

export const SnakeRenderer = memo(function SnakeRenderer({
  snake,
  skinColorId,
  customHeadUri,
  direction,
}: Props) {
  const { cellSize } = useBoardLayout();
  const skin = SNAKE_SKIN_COLORS.find((s) => s.id === skinColorId) ?? SNAKE_SKIN_COLORS[0];

  if (!snake.length || cellSize <= 0) {
    return null;
  }

  return (
    <>
      {snake.map((segment, index) => {
        const isHead = index === 0;
        const left = segment.x * cellSize;
        const top = segment.y * cellSize;
        const opacity = 1 - (index / snake.length) * 0.28;

        if (isHead) {
          const headSize = Math.round(cellSize * (customHeadUri ? 1.0 : 0.96));
          const inset = (cellSize - headSize) / 2;
          return (
            <View
              key={`head-${index}`}
              style={[
                styles.headWrapper,
                { left, top, width: cellSize, height: cellSize, paddingLeft: inset, paddingTop: inset },
              ]}
            >
              <CustomSnakeHead
                uri={customHeadUri ?? ''}
                size={headSize}
                skinColor={skin.body}
                variant="game"
                showPhoto={!!customHeadUri}
                direction={direction}
              />
            </View>
          );
        }

        const bodySize = cellSize - 4;
        return (
          <View
            key={`seg-${index}`}
            style={[
              styles.segment,
              {
                left: left + 2,
                top: top + 2,
                width: bodySize,
                height: bodySize,
                borderRadius: bodySize / 3,
                backgroundColor: skin.body,
                opacity,
              },
            ]}
          />
        );
      })}
    </>
  );
});

const styles = StyleSheet.create({
  segment: {
    position: 'absolute',
  },
  headWrapper: {
    position: 'absolute',
    zIndex: 50,
  },
});
