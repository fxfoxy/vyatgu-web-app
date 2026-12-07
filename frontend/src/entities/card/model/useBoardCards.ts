import { useCallback, useEffect, useMemo } from 'react'

import { useShallow } from 'zustand/react/shallow'

import { groupByColumn } from './grouping'
import { useCardStore } from './store'
import type { Card } from './types'

const EMPTY_CARDS: Card[] = []

export function useBoardCards(boardId: number) {
  const cards = useCardStore((state) => state.cardsByBoard[boardId] ?? EMPTY_CARDS)
  const isLoading = useCardStore((state) => state.isLoadingByBoard[boardId] ?? false)
  const isLoaded = useCardStore((state) => state.loadedBoards[boardId] ?? false)
  const error = useCardStore((state) => state.errorByBoard[boardId] ?? '')
  const operationError = useCardStore((state) => state.operationError)

  const {
    reload,
    clearOperationError,
    createCardInColumn,
    updateCard,
    removeCard,
    moveCard,
    reorderCards,
  } = useCardStore(
    useShallow((state) => ({
      reload: state.reload,
      clearOperationError: state.clearOperationError,
      createCardInColumn: state.createCardInColumn,
      updateCard: state.updateCard,
      removeCard: state.removeCard,
      moveCard: state.moveCard,
      reorderCards: state.reorderCards,
    })),
  )

  useEffect(() => {
    void useCardStore.getState().load(boardId)
  }, [boardId])

  const cardsByColumn = useMemo(() => groupByColumn(cards), [cards])

  const reloadCards = useCallback(() => {
    void reload(boardId)
  }, [boardId, reload])

  const createCardInColumnForBoard = useCallback(
    (columnId: number, input: { title: string; content: string | null; color: string | null }) =>
      createCardInColumn(boardId, columnId, input),
    [boardId, createCardInColumn],
  )

  const updateCardForBoard = useCallback(
    (cardId: number, input: { title?: string; content?: string | null; color?: string | null }) =>
      updateCard(boardId, cardId, input),
    [boardId, updateCard],
  )

  const moveCardForBoard = useCallback(
    (cardId: number, targetColumnId: number, targetIndex: number) => {
      moveCard(boardId, cardId, targetColumnId, targetIndex)
    },
    [boardId, moveCard],
  )

  const reorderCardsForBoard = useCallback(
    (columnId: number, orderedCardIds: number[]) => {
      reorderCards(boardId, columnId, orderedCardIds)
    },
    [boardId, reorderCards],
  )

  return {
    cards,
    cardsByColumn,
    isLoading: isLoading || (!isLoaded && !error),
    error,
    operationError,
    clearOperationError,
    reload: reloadCards,
    createCardInColumn: createCardInColumnForBoard,
    updateCard: updateCardForBoard,
    removeCard,
    moveCard: moveCardForBoard,
    reorderCards: reorderCardsForBoard,
  }
}
