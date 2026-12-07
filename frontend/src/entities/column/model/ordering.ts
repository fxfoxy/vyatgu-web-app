import type { BoardColumn } from './types'

/** Максимальная позиция колонки на бэкенде (0..32 → 33 колонки). */
export const MAX_ORDINAL = 32

export function byOrdinal(a: BoardColumn, b: BoardColumn): number {
  return a.ordinal_position - b.ordinal_position
}

export function findFreeOrdinal(columns: BoardColumn[]): number | null {
  const used = new Set(columns.map((column) => column.ordinal_position))

  for (let position = 0; position <= MAX_ORDINAL; position += 1) {
    if (!used.has(position)) {
      return position
    }
  }

  return null
}

/** Оптимистичный своп ordinal_position колонки с соседней. */
export function swapWithNeighbor(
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
