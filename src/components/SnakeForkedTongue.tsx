import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Direction } from '../types/game';

interface Props {
  size: number;
  direction: Direction;
}

/** Curved forked snake tongue — extends in movement direction, never over the face. */
export function SnakeForkedTongue({ size, direction }: Props) {
  const w = Math.round(size * 1.1);
  const h = Math.round(size * 0.65);
  const rotation = directionRotation(direction);

  return (
    <View
      style={[
        styles.wrap,
        {
          width: w,
          height: h,
          transform: [{ rotate: `${rotation}deg` }],
        },
      ]}
    >
      <Svg width={w} height={h} viewBox="0 0 56 32">
        <Path
          d="M6 16 C12 16 16 10 24 8 C32 6 40 10 48 16 C44 14 40 13 36 14 C32 15 28 18 24 21 C20 24 14 26 10 24 C12 20 8 18 6 16 Z"
          fill="#E53935"
          stroke="#111"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <Path
          d="M48 16 L42 11 M48 16 L42 21"
          stroke="#111"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

function directionRotation(direction: Direction): number {
  switch (direction) {
    case 'RIGHT':
      return 0;
    case 'DOWN':
      return 90;
    case 'LEFT':
      return 180;
    case 'UP':
      return -90;
    default:
      return 0;
  }
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
