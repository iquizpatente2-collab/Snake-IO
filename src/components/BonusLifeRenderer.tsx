import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { BonusLife } from '../types/game';
import { useBoardLayout } from '../context/BoardLayoutContext';
import { theme } from '../constants/theme';

interface Props {
  bonusLife: BonusLife | null;
}

export function BonusLifeRenderer({ bonusLife }: Props) {
  const { cellSize } = useBoardLayout();
  const blink = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!bonusLife) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0.2, duration: 400, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [bonusLife, blink]);

  if (!bonusLife) return null;

  return (
    <Animated.View
      style={[
        styles.cell,
        {
          left: bonusLife.position.x * cellSize,
          top: bonusLife.position.y * cellSize,
          width: cellSize,
          height: cellSize,
          opacity: blink,
        },
      ]}
    >
      <Text style={[styles.emoji, { fontSize: cellSize * 0.6 }]}>💖</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cell: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.danger,
    shadowOpacity: 1,
    shadowRadius: 12,
  },
  emoji: {},
});
