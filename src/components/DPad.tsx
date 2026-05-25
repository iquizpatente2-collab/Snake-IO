import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { Direction } from '../types/game';
import { theme } from '../constants/theme';

interface Props {
  onDirection: (dir: Direction) => void;
}

function DirButton({
  dir,
  label,
  onDirection,
}: {
  dir: Direction;
  label: string;
  onDirection: (dir: Direction) => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
      onPressIn={() => onDirection(dir)}
      android_disableSound
      hitSlop={4}
    >
      <Text style={styles.arrow}>{label}</Text>
    </Pressable>
  );
}

export function DPad({ onDirection }: Props) {
  return (
    <View style={styles.container} pointerEvents="box-none">
      <View style={styles.row}>
        <DirButton dir="UP" label="▲" onDirection={onDirection} />
      </View>
      <View style={styles.row}>
        <DirButton dir="LEFT" label="◀" onDirection={onDirection} />
        <View style={styles.center} />
        <DirButton dir="RIGHT" label="▶" onDirection={onDirection} />
      </View>
      <View style={styles.row}>
        <DirButton dir="DOWN" label="▼" onDirection={onDirection} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: theme.card,
    borderWidth: 2,
    borderColor: theme.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
  },
  btnPressed: {
    backgroundColor: theme.bgSecondary,
    borderColor: theme.accent,
    transform: [{ scale: 0.96 }],
  },
  center: {
    width: 64,
    height: 64,
    margin: 4,
  },
  arrow: {
    color: theme.accent,
    fontSize: 22,
    fontWeight: '700',
  },
});
