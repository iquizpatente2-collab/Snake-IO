import React, { memo } from 'react';
import { Image, StyleSheet, ImageStyle, StyleProp } from 'react-native';
import { Direction } from '../types/game';

const TONGUE_SOURCE = require('../../assets/images/snake-tongue.png');

interface Props {
  direction: Direction;
  size: number;
  style?: StyleProp<ImageStyle>;
}

/** Viking-helmet tongue asset — PNG with transparent background */
export const SnakeTongueImage = memo(function SnakeTongueImage({
  direction,
  size,
  style,
}: Props) {
  const rotate = getTongueRotation(direction);

  return (
    <Image
      source={TONGUE_SOURCE}
      style={[
        styles.tongue,
        {
          width: size,
          height: size * 0.78,
          transform: [{ rotate }],
        },
        style,
      ]}
      resizeMode="contain"
    />
  );
});

export function getTongueRotation(direction: Direction): string {
  switch (direction) {
    case 'RIGHT':
      return '90deg';
    case 'LEFT':
      return '-90deg';
    case 'UP':
      return '0deg';
    case 'DOWN':
      return '180deg';
    default:
      return '90deg';
  }
}

export function getTongueOffset(
  direction: Direction,
  headSize: number,
): { extraW: number; extraH: number; placement: ImageStyle } {
  const tongueW = Math.round(headSize * 0.55);
  const tongueH = Math.round(tongueW * 0.78);
  const gap = Math.round(headSize * 0.22);

  switch (direction) {
    case 'RIGHT':
      return {
        extraW: gap + tongueW * 0.4,
        extraH: 0,
        placement: {
          position: 'absolute',
          right: -gap,
          top: (headSize - tongueH) / 2,
          zIndex: 6,
        },
      };
    case 'LEFT':
      return {
        extraW: gap + tongueW * 0.4,
        extraH: 0,
        placement: {
          position: 'absolute',
          left: -gap,
          top: (headSize - tongueH) / 2,
          zIndex: 6,
        },
      };
    case 'UP':
      return {
        extraW: 0,
        extraH: gap + tongueH * 0.35,
        placement: {
          position: 'absolute',
          top: -gap,
          left: (headSize - tongueW) / 2,
          zIndex: 6,
        },
      };
    case 'DOWN':
      return {
        extraW: 0,
        extraH: gap + tongueH * 0.35,
        placement: {
          position: 'absolute',
          bottom: -gap,
          left: (headSize - tongueW) / 2,
          zIndex: 6,
        },
      };
    default:
      return {
        extraW: gap,
        extraH: 0,
        placement: {
          position: 'absolute',
          right: -gap,
          top: (headSize - tongueH) / 2,
          zIndex: 6,
        },
      };
  }
}

const styles = StyleSheet.create({
  tongue: {
    backgroundColor: 'transparent',
  },
});
