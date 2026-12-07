import { create } from 'zustand'

import { ApiError, formatRequestError } from '@/shared/api'

import {
  createCard,
  deleteCard,
  editCard,
  getCards,
  moveCardToColumn,
  orderColumnCards,
} from '../api'
import { bySort, nextSortIndex, orderPayload } from './grouping'
import type { Card } from './types'

const LOAD_ERROR = 'Не удалось загрузить карточки. Попробуйте ещё раз'
const MOVE_ERROR = 'Не удалось переместить карточку. Попробуйте ещё раз'
const REORDER_ERROR = 'Не удалось применить новый порядок. Попробуйте ещё раз'

/** Id временной карточки, которой мы заполняем место до ответа сервера. */
const TEMPORARY_CARD_ID = -1

type CreateCardInput = {
  title: string
  content: string | null
  color: string | null
}

type UpdateCardInput = {
  title?: string
  content?: string | null
  color?: string | null
}

type CardStore = {
  cardsByBoard: Record<number, Card[]>
  isLoadingByBoard: Record<number, boolean>
  loadedBoards: Record<number, boolean>
  errorByBoard: Record<number, string>
  operationError: string
  load: (boardId: number) => Promise<void>
  reload: (boardId: number) => Promise<void>
  clearOperationError: () => void
  createCardInColumn: (boardId: number, columnId: number, input: CreateCardInput) => Promise<Card>
  updateCard: (boardId: number, cardId: number, input: UpdateCardInput) => Promise<Card>
  removeCard: (card: Card) => Promise<void>
  moveCard: (boardId: number, cardId: number, targetColumnId: number, targetIndex: number) => void
  reorderCards: (boardId: number, columnId: number, orderedCardIds: number[]) => void
  clearBoard: (boardId: number) => void
  reset: () => void
}

const requestIds = new Map<number, number>()

function nextRequestId(boardId: number): number {
  const id = (requestIds.get(boardId) ?? 0) + 1
  requestIds.set(boardId, id)
  return id
}

export const useCardStore = create<CardStore>((set, get) => {
  const cardsFor = (boardId: number): Card[] => get().cardsByBoard[boardId] ?? []

  const setCardsFor = (boardId: number, cards: Card[]): void => {
    set((state) => ({
      cardsByBoard: { ...state.cardsByBoard, [boardId]: cards },
    }))
  }

  const fetchCards = async (boardId: number) => {
    const currentRequest = nextRequestId(boardId)
    set((state) => ({
      isLoadingByBoard: { ...state.isLoadingByBoard, [boardId]: true },
      errorByBoard: { ...state.errorByBoard, [boardId]: '' },
    }))

    try {
      const cards = await getCards(boardId)
      if (requestIds.get(boardId) !== currentRequest) {
        return
      }
      set((state) => ({
        cardsByBoard: { ...state.cardsByBoard, [boardId]: cards },
        loadedBoards: { ...state.loadedBoards, [boardId]: true },
      }))
    } catch (requestError) {
      if (requestIds.get(boardId) !== currentRequest) {
        return
      }
      set((state) => ({
        errorByBoard: {
          ...state.errorByBoard,
          [boardId]:
            requestError instanceof ApiError ? formatRequestError(requestError) : LOAD_ERROR,
        },
      }))
    } finally {
      if (requestIds.get(boardId) === currentRequest) {
        set((state) => ({
          isLoadingByBoard: { ...state.isLoadingByBoard, [boardId]: false },
        }))
      }
    }
  }

  return {
    cardsByBoard: {},
    isLoadingByBoard: {},
    loadedBoards: {},
    errorByBoard: {},
    operationError: '',
    load: async (boardId) => {
      const { loadedBoards, isLoadingByBoard } = get()
      if (loadedBoards[boardId] || isLoadingByBoard[boardId]) {
        return
      }
      await fetchCards(boardId)
    },
    reload: fetchCards,
    clearOperationError: () => set({ operationError: '' }),
    createCardInColumn: async (boardId, columnId, input) => {
      const snapshot = cardsFor(boardId)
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

      set({ operationError: '' })
      setCardsFor(boardId, optimistic)

      try {
        const created = await createCard({
          board_id: boardId,
          column_id: columnId,
          sort_index: sortIndex,
          ...input,
        })
        setCardsFor(
          boardId,
          cardsFor(boardId).map((card) => (card.card_id === TEMPORARY_CARD_ID ? created : card)),
        )
        return created
      } catch (requestError) {
        if (cardsFor(boardId) === optimistic) {
          setCardsFor(boardId, snapshot)
        }
        throw requestError
      }
    },
    updateCard: async (boardId, cardId, input) => {
      const snapshot = cardsFor(boardId)
      const optimistic = snapshot.map((card) =>
        card.card_id === cardId ? { ...card, ...input } : card,
      )

      set({ operationError: '' })
      setCardsFor(boardId, optimistic)

      try {
        const updated = await editCard({ card_id: cardId, board_id: boardId, ...input })
        setCardsFor(
          boardId,
          cardsFor(boardId).map((card) => (card.card_id === cardId ? updated : card)),
        )
        return updated
      } catch (requestError) {
        if (cardsFor(boardId) === optimistic) {
          setCardsFor(boardId, snapshot)
        }
        throw requestError
      }
    },
    removeCard: async (card) => {
      const { board_id: boardId } = card
      const snapshot = cardsFor(boardId)
      const optimistic = snapshot.filter((item) => item.card_id !== card.card_id)

      set({ operationError: '' })
      setCardsFor(boardId, optimistic)

      try {
        await deleteCard(card.card_id, boardId)
      } catch (requestError) {
        if (cardsFor(boardId) === optimistic) {
          setCardsFor(boardId, snapshot)
        }
        throw requestError
      }
    },
    moveCard: (boardId, cardId, targetColumnId, targetIndex) => {
      const snapshot = cardsFor(boardId)
      const card = snapshot.find((item) => item.card_id === cardId)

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

      set({ operationError: '' })
      setCardsFor(boardId, optimistic)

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
        if (cardsFor(boardId) === optimistic) {
          setCardsFor(boardId, snapshot)
        }
        set({
          operationError:
            requestError instanceof ApiError ? formatRequestError(requestError) : MOVE_ERROR,
        })
      })
    },
    reorderCards: (boardId, columnId, orderedCardIds) => {
      const snapshot = cardsFor(boardId)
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

      set({ operationError: '' })
      setCardsFor(boardId, optimistic)

      void orderColumnCards({
        board_id: boardId,
        column_id: columnId,
        cards_order: orderPayload(reordered),
      }).catch((requestError: unknown) => {
        if (cardsFor(boardId) === optimistic) {
          setCardsFor(boardId, snapshot)
        }
        set({
          operationError:
            requestError instanceof ApiError ? formatRequestError(requestError) : REORDER_ERROR,
        })
      })
    },
    clearBoard: (boardId) => {
      requestIds.delete(boardId)
      set((state) => {
        const cardsByBoard = { ...state.cardsByBoard }
        const isLoadingByBoard = { ...state.isLoadingByBoard }
        const loadedBoards = { ...state.loadedBoards }
        const errorByBoard = { ...state.errorByBoard }
        delete cardsByBoard[boardId]
        delete isLoadingByBoard[boardId]
        delete loadedBoards[boardId]
        delete errorByBoard[boardId]
        return { cardsByBoard, isLoadingByBoard, loadedBoards, errorByBoard, operationError: '' }
      })
    },
    reset: () => {
      requestIds.clear()
      set({
        cardsByBoard: {},
        isLoadingByBoard: {},
        loadedBoards: {},
        errorByBoard: {},
        operationError: '',
      })
    },
  }
})
