import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GRID_COLS } from '../constants/gameConstants';
import { theme } from '../constants/theme';
import { useBoardLayout } from '../context/BoardLayoutContext';

interface Props {
  children: React.ReactNode;
}

export function GameBoard({ children }: Props) {
  const { cellSize, boardWidth, boardHeight, gridRows } = useBoardLayout();

  const gridLines = [];
  for (let i = 0; i <= GRID_COLS; i++) {
    gridLines.push(
      <View
        key={`v-${i}`}
        style={[styles.gridLine, { left: i * cellSize, height: boardHeight }]}
      />,
    );
  }
  for (let i = 0; i <= gridRows; i++) {
    gridLines.push(
      <View
        key={`h-${i}`}
        style={[styles.gridLineH, { top: i * cellSize, width: boardWidth }]}
      />,
    );
  }

  return (
    <View style={[styles.wrapper, { width: boardWidth, height: boardHeight }]}>
      <View style={[styles.board, { width: boardWidth, height: boardHeight }]}>
        {gridLines}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    backgroundColor: theme.boardBg,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: theme.cardBorder,
    overflow: 'hidden',
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    width: 1,
    backgroundColor: theme.boardGrid,
    opacity: 0.5,
  },
  gridLineH: {
    position: 'absolute',
    height: 1,
    backgroundColor: theme.boardGrid,
    opacity: 0.5,
  },
});
