import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { PowerUp } from '../types/game';
import { POWERUP_EMOJI } from '../constants/gameConstants';
import { useBoardLayout } from '../context/BoardLayoutContext';

interface Props {
  powerUps: PowerUp[];
}

export function PowerUpRenderer({ powerUps }: Props) {
  return (
    <>
      {powerUps.map((pu) => (
        <PowerUpCell key={pu.id} powerUp={pu} />
      ))}
    </>
  );
}

function PowerUpCell({ powerUp }: { powerUp: PowerUp }) {
  const { cellSize } = useBoardLayout();
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 2000, useNativeDriver: true }),
    );
    anim.start();
    return () => anim.stop();
  }, [spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.cell,
        {
          left: powerUp.position.x * cellSize,
          top: powerUp.position.y * cellSize,
          width: cellSize,
          height: cellSize,
          transform: [{ rotate }],
        },
      ]}
    >
      <Text style={[styles.emoji, { fontSize: cellSize * 0.55 }]}>
        {POWERUP_EMOJI[powerUp.type]}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cell: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {},
});
