import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { FoodItem } from '../types/game';
import { FOOD_EMOJI } from '../constants/gameConstants';
import { useBoardLayout } from '../context/BoardLayoutContext';

interface Props {
  foods: FoodItem[];
}

export function FoodRenderer({ foods }: Props) {
  return (
    <>
      {foods.map((food) => (
        <FoodCell key={food.id} food={food} />
      ))}
    </>
  );
}

function FoodCell({ food }: { food: FoodItem }) {
  const { cellSize } = useBoardLayout();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 600, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  const isRare = food.type === 'grapes';

  return (
    <Animated.View
      style={[
        styles.cell,
        {
          left: food.position.x * cellSize,
          top: food.position.y * cellSize,
          width: cellSize,
          height: cellSize,
          transform: [{ scale: pulse }],
        },
        isRare && styles.rareGlow,
      ]}
    >
      <Text style={[styles.emoji, { fontSize: cellSize * 0.65 }]}>{FOOD_EMOJI[food.type]}</Text>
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
  rareGlow: {
    shadowColor: '#bf5fff',
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 10,
  },
});
