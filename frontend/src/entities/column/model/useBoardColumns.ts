import { useCallback, useEffect } from 'react'

import { useShallow } from 'zustand/react/shallow'

import { findFreeOrdinal } from './ordering'
import { useColumnStore } from './store'
import type { BoardColumn } from './types'

const EMPTY_COLUMNS: BoardColumn[] = []

export function useBoardColumns(boardId: number) {
  const columns = useColumnStore((state) => state.columnsByBoard[boardId] ?? EMPTY_COLUMNS)
  const isLoading = useColumnStore((state) => state.isLoadingByBoard[boardId] ?? false)
  const isLoaded = useColumnStore((state) => state.loadedBoards[boardId] ?? false)
  const error = useColumnStore((state) => state.errorByBoard[boardId] ?? '')
  const isMovingColumn = useColumnStore((state) => state.isMovingColumn)

  const { reload, addColumn, updateColumn, moveColumn } = useColumnStore(
    useShallow((state) => ({
      reload: state.reload,
      addColumn: state.addColumn,
      updateColumn: state.updateColumn,
      moveColumn: state.moveColumn,
    })),
  )

  useEffect(() => {
    void useColumnStore.getState().load(boardId)
  }, [boardId])

  const reloadBoard = useCallback(() => {
    void reload(boardId)
  }, [boardId, reload])

  const moveBoardColumn = useCallback(
    (columnId: number, direction: -1 | 1) => {
      moveColumn(boardId, columnId, direction)
    },
    [boardId, moveColumn],
  )

  const nextOrdinal = findFreeOrdinal(columns)

  return {
    columns,
    isLoading: isLoading || (!isLoaded && !error),
    error,
    reload: reloadBoard,
    addColumn,
    updateColumn,
    moveColumn: moveBoardColumn,
    isMovingColumn,
    nextOrdinal,
    canAddColumn: nextOrdinal !== null,
  }
}
