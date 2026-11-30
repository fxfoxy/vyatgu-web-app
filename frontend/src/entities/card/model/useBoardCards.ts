import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, formatRequestError } from '@/shared/api'
import type { Card, CardDragState, CardDropTarget } from './types'
import {
  createCard,
  deleteCard,
  editCard,
  getCards,
  moveCardToColumn,
  orderColumnCards,
} from '../api'

function bySort(a: Card, b: Card): number {
  return a.sort_index - b.sort_index
}

/** Группирует карточки по колонкам, каждый список отсортирован по sort_index. */
function groupByColumn(cards: Card[]): Record<number, Card[]> {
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
function nextSortIndex(cards: Card[], columnId: number): number {
  const columnCards = cards.filter((card) => card.column_id === columnId)
  if (columnCards.length === 0) {
    return 0
  }
  return Math.max(...columnCards.map((card) => card.sort_index)) + 1
}

/** { "<card_id>": sort_index } из упорядоченного списка карточек. */
function orderPayload(orderedCards: Card[]): Record<string, number> {
  const payload: Record<string, number> = {}
  orderedCards.forEach((card, index) => {
    payload[String(card.card_id)] = index
  })
  return payload
}

/** Id временной карточки, которой мы заполняем место до ответа сервера. */
const TEMPORARY_CARD_ID = -1

export function useBoardCards(boardId: number) {
  const [cards, setCards] = useState<Card[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [operationError, setOperationError] = useState('')
  const [drag, setDrag] = useState<CardDragState | null>(null)
  const [dropTarget, setDropTarget] = useState<CardDropTarget | null>(null)

  const cardsRef = useRef<Card[]>([])
  useEffect(() => {
    cardsRef.current = cards
  }, [cards])

  useEffect(() => {
    let isCancelled = false

    getCards(boardId)
      .then((nextCards) => {
        if (!isCancelled) {
          setCards(nextCards)
        }
      })
      .catch((requestError: unknown) => {
        if (isCancelled) {
          return
        }

        setError(
          requestError instanceof ApiError
            ? formatRequestError(requestError)
            : 'Не удалось загрузить карточки. Попробуйте ещё раз',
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

  const clearOperationError = useCallback(() => {
    setOperationError('')
  }, [])

  const cardsByColumn = useMemo(() => groupByColumn(cards), [cards])

  /**
   * Создаёт карточку: оптимистично добавляет временную карточку,
   * на успех заменяет её ответом сервера, на ошибку откатывает.
   * Ошибку пробрасывает вверх — форму её покажет.
   */
  const createCardInColumn = useCallback(
    async (
      columnId: number,
      input: { title: string; content: string | null; color: string | null },
    ): Promise<Card> => {
      const snapshot = cardsRef.current
      const sortIndex = nextSortIndex(snapshot, columnId)
      const optimisticCard: Card = {
        card_id: TEMPORARY_CARD_ID,
        board_id: boardId,
        column_id: columnId,
        sort_index: sortIndex,
        title: input.title,
        content: input.content,
        color: input.color,
        is_archived: false,
        created_datetime: '',
        updated_datetime: null,
      }
      const optimistic = [...snapshot, optimisticCard]

      setOperationError('')
      setCards(optimistic)

      try {
        const created = await createCard({
          board_id: boardId,
          column_id: columnId,
          sort_index: sortIndex,
          ...input,
        })
        setCards((previous) =>
          previous.map((card) => (card.card_id === TEMPORARY_CARD_ID ? created : card)),
        )
        return created
      } catch (requestError) {
        setCards((previous) => (previous === optimistic ? snapshot : previous))
        throw requestError
      }
    },
    [boardId],
  )

  /**
   * Обновляет поля карточки (title/content/color).
   * Ошибку пробрасывает вверх — форму её покажет.
   */
  const updateCard = useCallback(
    async (
      cardId: number,
      input: { title?: string; content?: string | null; color?: string | null },
    ): Promise<Card> => {
      const snapshot = cardsRef.current
      const optimistic = snapshot.map((card) =>
        card.card_id === cardId ? { ...card, ...input } : card,
      )

      setOperationError('')
      setCards(optimistic)

      try {
        const updated = await editCard({ card_id: cardId, board_id: boardId, ...input })
        setCards((previous) => previous.map((card) => (card.card_id === cardId ? updated : card)))
        return updated
      } catch (requestError) {
        setCards((previous) => (previous === optimistic ? snapshot : previous))
        throw requestError
      }
    },
    [boardId],
  )

  /**
   * Удаляет карточку. Ошибку пробрасывает вверх — модалку её покажет.
   */
  const removeCard = useCallback(
    async (card: Card): Promise<void> => {
      const snapshot = cardsRef.current
      const optimistic = snapshot.filter((item) => item.card_id !== card.card_id)

      setOperationError('')
      setCards(optimistic)

      try {
        await deleteCard(card.card_id, boardId)
      } catch (requestError) {
        setCards((previous) => (previous === optimistic ? snapshot : previous))
        throw requestError
      }
    },
    [boardId],
  )

  /**
   * DnD: перенос карточки в targetIndex колонки targetColumnId.
   * Та же колонка → только order-column-cards.
   * Другая колонка → edit-card (новый column_id), затем order-column-cards
   * по каждой затронутой колонке (пустая исходная — пустой объект, no-op).
   * Позиция не изменилась → запросов нет. Ошибка → откат + operationError.
   */
  const moveCard = useCallback(
    (cardId: number, targetColumnId: number, targetIndex: number): void => {
      const snapshot = cardsRef.current
      const card = snapshot.find((item) => item.card_id === cardId)

      setDrag(null)
      setDropTarget(null)

      if (!card) {
        return
      }

      const sourceColumnId = card.column_id
      const withoutCard = snapshot.filter((item) => item.card_id !== cardId)
      const sourceList = withoutCard
        .filter((item) => item.column_id === sourceColumnId)
        .sort(bySort)
      const targetList = withoutCard
        .filter((item) => item.column_id === targetColumnId)
        .sort(bySort)

      const sameColumn = sourceColumnId === targetColumnId
      const clampedIndex = Math.max(0, Math.min(targetIndex, targetList.length))
      const movedCard = sameColumn ? card : { ...card, column_id: targetColumnId }
      const newTargetList = [
        ...targetList.slice(0, clampedIndex),
        movedCard,
        ...targetList.slice(clampedIndex),
      ]
      const newSourceList = sameColumn ? newTargetList : sourceList

      // Порядок в исходной колонке не изменился → вообще не ходим на сервер
      const currentOrder = snapshot
        .filter((item) => item.column_id === sourceColumnId)
        .sort(bySort)
        .map((item) => item.card_id)
      const nextOrder = newTargetList.map((item) => item.card_id)
      if (sameColumn && nextOrder.join(',') === currentOrder.join(',')) {
        return
      }

      const optimistic = [
        ...withoutCard.filter(
          (item) => item.column_id !== sourceColumnId && item.column_id !== targetColumnId,
        ),
        ...newSourceList.map((item, index) => ({ ...item, sort_index: index })),
        ...(sameColumn ? [] : newTargetList.map((item, index) => ({ ...item, sort_index: index }))),
      ]

      setOperationError('')
      setCards(optimistic)

      const run = async (): Promise<void> => {
        if (sameColumn) {
          await orderColumnCards({
            board_id: boardId,
            column_id: sourceColumnId,
            cards_order: orderPayload(newTargetList),
          })
          return
        }

        await moveCardToColumn(
          cardId,
          boardId,
          targetColumnId,
          nextSortIndex(targetList, targetColumnId),
        )

        const orderRequests: Promise<void>[] = []
        if (newSourceList.length > 0) {
          orderRequests.push(
            orderColumnCards({
              board_id: boardId,
              column_id: sourceColumnId,
              cards_order: orderPayload(newSourceList),
            }),
          )
        }
        orderRequests.push(
          orderColumnCards({
            board_id: boardId,
            column_id: targetColumnId,
            cards_order: orderPayload(newTargetList),
          }),
        )
        await Promise.all(orderRequests)
      }

      void run().catch((requestError: unknown) => {
        setCards((previous) => (previous === optimistic ? snapshot : previous))
        setOperationError(
          requestError instanceof ApiError
            ? formatRequestError(requestError)
            : 'Не удалось переместить карточку. Попробуйте ещё раз',
        )
      })
    },
    [boardId],
  )

  /**
   * Переупорядочивает карточки внутри колонки без смены колонки.
   * Публичная точка для будущих кнопок «вверх/вниз».
   */
  const reorderCards = useCallback(
    (columnId: number, orderedCardIds: number[]): void => {
      const snapshot = cardsRef.current
      const current = snapshot.filter((item) => item.column_id === columnId).sort(bySort)

      const byId = new Map(current.map((item) => [item.card_id, item]))
      const reordered = orderedCardIds
        .map((id) => byId.get(id))
        .filter((item): item is Card => item !== undefined)

      // Состав не изменился (карточка появилась/исчезла) → не ходим на сервер
      if (reordered.length !== current.length) {
        return
      }

      const isNoOp = reordered.every((item, index) => item.card_id === current[index].card_id)
      if (isNoOp) {
        return
      }

      const optimistic = snapshot.map((item) => {
        if (item.column_id !== columnId) {
          return item
        }
        const newIndex = reordered.findIndex(
          (reorderedItem) => reorderedItem.card_id === item.card_id,
        )
        return { ...item, sort_index: newIndex }
      })

      setOperationError('')
      setCards(optimistic)

      void orderColumnCards({
        board_id: boardId,
        column_id: columnId,
        cards_order: orderPayload(reordered),
      }).catch((requestError: unknown) => {
        setCards((previous) => (previous === optimistic ? snapshot : previous))
        setOperationError(
          requestError instanceof ApiError
            ? formatRequestError(requestError)
            : 'Не удалось применить новый порядок. Попробуйте ещё раз',
        )
      })
    },
    [boardId],
  )

  /** Сбрасывает подсветку drop-зоны при уходе курсора из колонки. */
  const clearDropTargetForColumn = useCallback((columnId: number) => {
    setDropTarget((previous) => (previous && previous.column_id === columnId ? null : previous))
  }, [])

  /**
   * Публичный сеттер drop-цели. Событие dragover летит несколько раз
   * в секунду — пропускаем перерисовку, пока цель не изменилась.
   */
  const updateDropTarget = useCallback((next: CardDropTarget | null) => {
    setDropTarget((previous) =>
      previous !== null &&
      next !== null &&
      previous.column_id === next.column_id &&
      previous.index === next.index
        ? previous
        : next,
    )
  }, [])

  return {
    cards,
    cardsByColumn,
    isLoading,
    error,
    operationError,
    clearOperationError,
    reload,
    drag,
    setDrag,
    dropTarget,
    setDropTarget: updateDropTarget,
    clearDropTargetForColumn,
    createCardInColumn,
    updateCard,
    removeCard,
    moveCard,
    reorderCards,
  }
}
