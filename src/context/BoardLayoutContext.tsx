import React, { createContext, useContext, useMemo, useEffect } from 'react';
import { GRID_COLS } from '../constants/gameConstants';
import { setActiveGridRows } from '../game/gameLayout';

export const CONTROLS_RESERVED_HEIGHT = 188;

interface BoardLayout {
  cellSize: number;
  boardWidth: number;
  boardHeight: number;
  gridRows: number;
}

const BoardLayoutContext = createContext<BoardLayout>({
  cellSize: 20,
  boardWidth: 280,
  boardHeight: 360,
  gridRows: 18,
});

interface Props {
  children: React.ReactNode;
  boardAreaWidth: number;
  boardAreaHeight: number;
}

export function BoardLayoutProvider({ children, boardAreaWidth, boardAreaHeight }: Props) {
  const layout = useMemo(() => {
    if (boardAreaWidth < 50 || boardAreaHeight < 50) {
      const cellSize = 20;
      const gridRows = 18;
      return {
        cellSize,
        boardWidth: cellSize * GRID_COLS,
        boardHeight: cellSize * gridRows,
        gridRows,
      };
    }

    const cellSize = Math.max(14, Math.floor(boardAreaWidth / GRID_COLS));
    const gridRows = Math.max(14, Math.floor(boardAreaHeight / cellSize));

    return {
      cellSize,
      boardWidth: cellSize * GRID_COLS,
      boardHeight: cellSize * gridRows,
      gridRows,
    };
  }, [boardAreaWidth, boardAreaHeight]);

  useEffect(() => {
    setActiveGridRows(layout.gridRows);
  }, [layout.gridRows]);

  return (
    <BoardLayoutContext.Provider value={layout}>{children}</BoardLayoutContext.Provider>
  );
}

export function useBoardLayout(): BoardLayout {
  return useContext(BoardLayoutContext);
}
