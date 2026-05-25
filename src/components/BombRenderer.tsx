import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { Bomb } from '../types/game';
import { BOMB_LIFETIME_MS } from '../constants/gameConstants';
import { useBoardLayout } from '../context/BoardLayoutContext';

interface Props {
  bombs: Bomb[];
  now: number;
}

export function BombRenderer({ bombs, now }: Props) {
  return (
    <>
      {bombs.map((bomb) => (
        <BombCell key={bomb.id} bomb={bomb} now={now} />
      ))}
    </>
  );
}

function BombCell({ bomb, now }: { bomb: Bomb; now: number }) {
  const { cellSize } = useBoardLayout();
  const blink = useRef(new Animated.Value(1)).current;
  const remaining = BOMB_LIFETIME_MS - (now - bomb.spawnedAt);
  const urgency = remaining < 5000;

  useEffect(() => {
    const duration = urgency ? 200 : 500;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0.3, duration, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [blink, urgency]);

  return (
    <Animated.View
      style={[
        styles.cell,
        {
          left: bomb.position.x * cellSize,
          top: bomb.position.y * cellSize,
          width: cellSize,
          height: cellSize,
          opacity: blink,
        },
        urgency && styles.urgent,
      ]}
    >
      <Text style={[styles.emoji, { fontSize: cellSize * 0.6 }]}>💣</Text>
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
  urgent: {
    shadowColor: '#ff4757',
    shadowOpacity: 1,
    shadowRadius: 8,
  },
});
