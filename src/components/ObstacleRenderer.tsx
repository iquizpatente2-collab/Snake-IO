import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Obstacle } from '../types/game';
import { useBoardLayout } from '../context/BoardLayoutContext';

interface Props {
  obstacles: Obstacle[];
}

const VARIANTS: [string, string][] = [
  ['#4a5568', '#2d3748'],
  ['#744210', '#975a16'],
  ['#553c9a', '#6b46c1'],
  ['#276749', '#2f855a'],
];

export function ObstacleRenderer({ obstacles }: Props) {
  return (
    <>
      {obstacles.map((obs) => (
        <ObstacleCell key={obs.id} obstacle={obs} />
      ))}
    </>
  );
}

function ObstacleCell({ obstacle }: { obstacle: Obstacle }) {
  const { cellSize } = useBoardLayout();
  const size = cellSize - 2;

  return (
    <View
      style={[
        styles.wrapper,
        {
          left: obstacle.position.x * cellSize + 1,
          top: obstacle.position.y * cellSize + 1,
          width: size,
          height: size,
        },
      ]}
    >
      <LinearGradient
        colors={VARIANTS[obstacle.variant % VARIANTS.length]}
        style={styles.block}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View
          style={[
            styles.innerHighlight,
            { right: size * 0.4, bottom: size * 0.5 },
          ]}
        />
        <View
          style={[
            styles.cracks,
            { width: size * 0.4 },
          ]}
        />
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
  },
  block: {
    flex: 1,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  innerHighlight: {
    position: 'absolute',
    top: 2,
    left: 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 3,
  },
  cracks: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    height: 2,
    backgroundColor: 'rgba(0,0,0,0.3)',
    transform: [{ rotate: '-30deg' }],
  },
});
