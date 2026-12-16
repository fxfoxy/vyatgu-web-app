import { request } from '@/shared/api'

import type { Card } from './model/types'

/**
 * Карточки доски (без архивных).
 * Бэкенд отдаёт их под ключом board_cards, как и board_columns.
 */
export async function getCards(boardId: number): Promise<Card[]> {
  const data = await request<{ board_cards: Card[] }>('/api/frontend/cards', {
    query: { board_id: boardId },
  })
  return data.board_cards ?? []
}

export type CreateCardInput = {
  board_id: number
  column_id: number
  /** Свободная позиция в колонке: max(sort_index) + 1. */
  sort_index: number
  title: string
  /** null — без описания. */
  content: string | null
  color: string | null
}

export async function createCard(input: CreateCardInput): Promise<Card> {
  return request<Card>('/api/frontend/create-card', {
    method: 'POST',
    body: input,
  })
}

export type EditCardInput = {
  card_id: number
  board_id: number
  title?: string
  /** null — очистить описание. */
  content?: string | null
  color?: string | null
  /** Новая колонка — перенос карточки между колонками. */
  column_id?: number
  /** Свободная позиция в новой колонке — обязательна для переноса. */
  sort_index?: number
}

export async function editCard(input: EditCardInput): Promise<Card> {
  return request<Card>('/api/frontend/edit-card', {
    method: 'POST',
    body: input,
  })
}

export async function deleteCard(cardId: number, boardId: number): Promise<void> {
  await request('/api/frontend/delete-card', {
    method: 'POST',
    body: { card_id: cardId, board_id: boardId },
  })
}

export type OrderColumnCardsInput = {
  board_id: number
  column_id: number
  /** Новые индексы всех карточек колонки: { "<card_id>": <sort_index> }. */
  cards_order: Record<string, number>
}

export async function orderColumnCards(input: OrderColumnCardsInput): Promise<void> {
  await request('/api/frontend/order-column-cards', {
    method: 'POST',
    body: input,
  })
}

/** Перенос карточки в другую колонку: edit-card с column_id и свободным sort_index. */
export async function moveCardToColumn(
  cardId: number,
  boardId: number,
  columnId: number,
  sortIndex: number,
): Promise<Card> {
  return editCard({
    card_id: cardId,
    board_id: boardId,
    column_id: columnId,
    sort_index: sortIndex,
  })
}
