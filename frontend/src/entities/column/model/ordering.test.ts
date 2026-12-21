import { describe, expect, it } from 'vitest'

import { byOrdinal, findFreeOrdinal, MAX_ORDINAL, swapWithNeighbor } from './ordering'
import type { BoardColumn } from './types'

function makeColumn(columnId: number, ordinal: number): BoardColumn {
  return {
    column_id: columnId,
    board_id: 1,
    ordinal_position: ordinal,
    title: `Колонка ${columnId}`,
    color: null,
  }
}

describe('byOrdinal', () => {
  it('сортирует колонки по позиции', () => {
    const columns = [makeColumn(2, 5), makeColumn(1, 1)]

    expect([...columns].sort(byOrdinal).map((column) => column.column_id)).toEqual([1, 2])
  })
})

describe('findFreeOrdinal', () => {
  it('находит первую свободную позицию', () => {
    const columns = [makeColumn(1, 0), makeColumn(2, 2)]

    expect(findFreeOrdinal(columns)).toBe(1)
  })

  it('на пустой доске возвращает 0', () => {
    expect(findFreeOrdinal([])).toBe(0)
  })

  it('возвращает null, когда все позиции заняты', () => {
    const columns = Array.from({ length: MAX_ORDINAL + 1 }, (_, index) =>
      makeColumn(index + 1, index),
    )

    expect(findFreeOrdinal(columns)).toBeNull()
  })
})

describe('swapWithNeighbor', () => {
  it('меняет колонки местами по позиции', () => {
    const columns = [makeColumn(1, 0), makeColumn(2, 1), makeColumn(3, 2)]

    const result = swapWithNeighbor(columns, 1, 1)

    expect(result.map((column) => [column.column_id, column.ordinal_position])).toEqual([
      [2, 0],
      [1, 1],
      [3, 2],
    ])
  })

  it('не сдвигает первую колонку влево', () => {
    const columns = [makeColumn(1, 0), makeColumn(2, 1)]

    expect(swapWithNeighbor(columns, 1, -1)).toBe(columns)
  })

  it('не сдвигает последнюю колонку вправо', () => {
    const columns = [makeColumn(1, 0), makeColumn(2, 1)]

    expect(swapWithNeighbor(columns, 2, 1)).toBe(columns)
  })

  it('несуществующая колонка — список без изменений', () => {
    const columns = [makeColumn(1, 0)]

    expect(swapWithNeighbor(columns, 99, 1)).toBe(columns)
  })

  it('исходный массив не мутируется', () => {
    const columns = [makeColumn(1, 0), makeColumn(2, 1)]
    const snapshot = columns.map((column) => ({ ...column }))

    swapWithNeighbor(columns, 1, 1)

    expect(columns).toEqual(snapshot)
  })
})
