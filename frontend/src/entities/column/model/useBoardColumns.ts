import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, formatRequestError } from '@/shared/api'
import type { BoardColumn } from './types'
import { getBoardColumns, moveBoardColumn } from '../api'

/** Максимальная позиция колонки на бэкенде (0..32 → 33 колонки). */
const MAX_ORDINAL = 32

function byOrdinal(a: BoardColumn, b: BoardColumn): number {
  return a.ordinal_position - b.ordinal_position
}

function findFreeOrdinal(columns: BoardColumn[]): number | null {
  const used = new Set(columns.map((column) => column.ordinal_position))

  for (let position = 0; position <= MAX_ORDINAL; position += 1) {
    if (!used.has(position)) {
      return position
    }
  }

  return null
}

/** Оптимистичный своп ordinal_position колонки с соседней. */
function swapWithNeighbor(
  columns: BoardColumn[],
  columnId: number,
  direction: -1 | 1,
): BoardColumn[] {
  const sorted = [...columns].sort(byOrdinal)
  const index = sorted.findIndex((column) => column.column_id === columnId)
  const targetIndex = index + direction

  if (index === -1 || targetIndex < 0 || targetIndex >= sorted.length) {
    return columns
  }

  const currentOrdinal = sorted[index].ordinal_position
  const targetOrdinal = sorted[targetIndex].ordinal_position

  const swapped = sorted.map((column) => {
    if (column.column_id === sorted[index].column_id) {
      return { ...column, ordinal_position: targetOrdinal }
    }
    if (column.column_id === sorted[targetIndex].column_id) {
      return { ...column, ordinal_position: currentOrdinal }
    }
    return column
  })

  // ordinal_position поменялись местами — возвращаем список в новом порядке
  return swapped.sort(byOrdinal)
}

export function useBoardColumns(boardId: number) {
  const [columns, setColumns] = useState<BoardColumn[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [isMovingColumn, setIsMovingColumn] = useState(false)

  const columnsRef = useRef<BoardColumn[]>([])
  useEffect(() => {
    columnsRef.current = columns
  }, [columns])

  useEffect(() => {
    let isCancelled = false

    getBoardColumns(boardId)
      .then((nextColumns) => {
        if (!isCancelled) {
          setColumns([...nextColumns].sort(byOrdinal))
        }
      })
      .catch((requestError: unknown) => {
        if (isCancelled) {
          return
        }

        setError(
          requestError instanceof ApiError
            ? formatRequestError(requestError)
            : 'Не удалось загрузить колонки. Попробуйте ещё раз',
        )
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      isCancelled = true
    }
  }, [boardId, reloadToken])

  const reload = useCallback(() => {
    setIsLoading(true)
    setError('')
    setReloadToken((token) => token + 1)
  }, [])

  const addColumn = useCallback((column: BoardColumn) => {
    setColumns((previous) => [...previous, column].sort(byOrdinal))
  }, [])

  const updateColumn = useCallback((column: BoardColumn) => {
    setColumns((previous) =>
      previous.map((item) => (item.column_id === column.column_id ? column : item)),
    )
  }, [])

  /**
   * Сдвиг колонки: оптимистичный своп с соседней, при ошибке — откат
   * к снапшоту (только если с тех пор состояние не менялось).
   */
  const moveColumn = useCallback(
    (columnId: number, direction: -1 | 1) => {
      if (isMovingColumn) {
        return
      }

      const snapshot = columnsRef.current
      const optimistic = swapWithNeighbor(snapshot, columnId, direction)
      if (optimistic === snapshot) {
        return
      }

      setColumns(optimistic)
      setIsMovingColumn(true)

      moveBoardColumn(boardId, columnId, direction)
        .catch(() => {
          // Откатываем, только если с тех пор список не пересобирали
          setColumns((previous) => (previous === optimistic ? snapshot : previous))
        })
        .finally(() => {
          setIsMovingColumn(false)
        })
    },
    [boardId, isMovingColumn],
  )

  const nextOrdinal = findFreeOrdinal(columns)

  return {
    columns,
    isLoading,
    error,
    reload,
    addColumn,
    updateColumn,
    moveColumn,
    isMovingColumn,
    nextOrdinal,
    canAddColumn: nextOrdinal !== null,
  }
}
