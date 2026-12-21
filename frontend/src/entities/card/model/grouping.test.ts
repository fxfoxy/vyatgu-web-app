import { describe, expect, it } from 'vitest'

import { bySort, groupByColumn, nextSortIndex, orderPayload } from './grouping'
import type { Card } from './types'

function makeCard(cardId: number, columnId: number, sortIndex: number): Card {
  return {
    card_id: cardId,
    board_id: 1,
    column_id: columnId,
    sort_index: sortIndex,
    title: `Карта ${cardId}`,
    content: null,
    color: null,
    is_archived: false,
    created_datetime: '2026-12-01T10:00:00+03:00',
    updated_datetime: null,
  }
}

describe('bySort', () => {
  it('сортирует карточки по sort_index', () => {
    const cards = [makeCard(3, 1, 2), makeCard(1, 1, 0), makeCard(2, 1, 1)]

    expect([...cards].sort(bySort).map((card) => card.card_id)).toEqual([1, 2, 3])
  })
})

describe('groupByColumn', () => {
  it('группирует карточки по колонкам и сортирует каждую группу', () => {
    const cards = [makeCard(1, 2, 1), makeCard(2, 1, 5), makeCard(3, 2, 0), makeCard(4, 1, 3)]

    const grouped = groupByColumn(cards)

    expect(Object.keys(grouped).map(Number).sort()).toEqual([1, 2])
    expect(grouped[1].map((card) => card.card_id)).toEqual([4, 2])
    expect(grouped[2].map((card) => card.card_id)).toEqual([3, 1])
  })

  it('на пустом списке возвращает пустой объект', () => {
    expect(groupByColumn([])).toEqual({})
  })
})

describe('nextSortIndex', () => {
  it('для пустой колонки возвращает 0', () => {
    expect(nextSortIndex([makeCard(1, 1, 0)], 2)).toBe(0)
  })

  it('возвращает максимум плюс один', () => {
    const cards = [makeCard(1, 1, 0), makeCard(2, 1, 4), makeCard(3, 2, 9)]

    expect(nextSortIndex(cards, 1)).toBe(5)
  })

  it('индексы другой колонки не влияют', () => {
    const cards = [makeCard(1, 1, 0), makeCard(2, 2, 7)]

    expect(nextSortIndex(cards, 1)).toBe(1)
  })
})

describe('orderPayload', () => {
  it('строит карту card_id → позиция', () => {
    const cards = [makeCard(5, 1, 3), makeCard(7, 1, 1), makeCard(2, 1, 0)]

    expect(orderPayload(cards)).toEqual({ '5': 0, '7': 1, '2': 2 })
  })
})
