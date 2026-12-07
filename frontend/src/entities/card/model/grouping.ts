import type { Card } from './types'

export function bySort(a: Card, b: Card): number {
  return a.sort_index - b.sort_index
}

/** Группирует карточки по колонкам, каждый список отсортирован по sort_index. */
export function groupByColumn(cards: Card[]): Record<number, Card[]> {
  const grouped: Record<number, Card[]> = {}

  for (const card of cards) {
    const list = grouped[card.column_id]
    if (list) {
      list.push(card)
    } else {
      grouped[card.column_id] = [card]
    }
  }

  for (const key of Object.keys(grouped)) {
    grouped[Number(key)].sort(bySort)
  }

  return grouped
}

/** Следующий free-индекс сортировки для новой карточки в колонке. */
export function nextSortIndex(cards: Card[], columnId: number): number {
  const columnCards = cards.filter((card) => card.column_id === columnId)
  if (columnCards.length === 0) {
    return 0
  }
  return Math.max(...columnCards.map((card) => card.sort_index)) + 1
}

/** { "<card_id>": sort_index } из упорядоченного списка карточек. */
export function orderPayload(orderedCards: Card[]): Record<string, number> {
  const payload: Record<string, number> = {}
  orderedCards.forEach((card, index) => {
    payload[String(card.card_id)] = index
  })
  return payload
}
