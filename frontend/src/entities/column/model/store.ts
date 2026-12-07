import { create } from 'zustand'

import { ApiError, formatRequestError } from '@/shared/api'

import { getBoardColumns, moveBoardColumn } from '../api'
import { byOrdinal, swapWithNeighbor } from './ordering'
import type { BoardColumn } from './types'

const LOAD_ERROR = 'Не удалось загрузить колонки. Попробуйте ещё раз'

type ColumnStore = {
  columnsByBoard: Record<number, BoardColumn[]>
  isLoadingByBoard: Record<number, boolean>
  loadedBoards: Record<number, boolean>
  errorByBoard: Record<number, string>
  isMovingColumn: boolean
  load: (boardId: number) => Promise<void>
  reload: (boardId: number) => Promise<void>
  addColumn: (column: BoardColumn) => void
  updateColumn: (column: BoardColumn) => void
  moveColumn: (boardId: number, columnId: number, direction: -1 | 1) => void
  clearBoard: (boardId: number) => void
  reset: () => void
}

const requestIds = new Map<number, number>()

function nextRequestId(boardId: number): number {
  const id = (requestIds.get(boardId) ?? 0) + 1
  requestIds.set(boardId, id)
  return id
}

export const useColumnStore = create<ColumnStore>((set, get) => {
  const fetchColumns = async (boardId: number) => {
    const currentRequest = nextRequestId(boardId)
    set((state) => ({
      isLoadingByBoard: { ...state.isLoadingByBoard, [boardId]: true },
      errorByBoard: { ...state.errorByBoard, [boardId]: '' },
    }))

    try {
      const columns = await getBoardColumns(boardId)
      if (requestIds.get(boardId) !== currentRequest) {
        return
      }
      set((state) => ({
        columnsByBoard: { ...state.columnsByBoard, [boardId]: [...columns].sort(byOrdinal) },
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
    columnsByBoard: {},
    isLoadingByBoard: {},
    loadedBoards: {},
    errorByBoard: {},
    isMovingColumn: false,
    load: async (boardId) => {
      const { loadedBoards, isLoadingByBoard } = get()
      if (loadedBoards[boardId] || isLoadingByBoard[boardId]) {
        return
      }
      await fetchColumns(boardId)
    },
    reload: fetchColumns,
    addColumn: (column) =>
      set((state) => {
        const current = state.columnsByBoard[column.board_id] ?? []
        return {
          columnsByBoard: {
            ...state.columnsByBoard,
            [column.board_id]: [...current, column].sort(byOrdinal),
          },
        }
      }),
    updateColumn: (column) =>
      set((state) => {
        const current = state.columnsByBoard[column.board_id] ?? []
        return {
          columnsByBoard: {
            ...state.columnsByBoard,
            [column.board_id]: current.map((item) =>
              item.column_id === column.column_id ? column : item,
            ),
          },
        }
      }),
    moveColumn: (boardId, columnId, direction) => {
      if (get().isMovingColumn) {
        return
      }

      const snapshot = get().columnsByBoard[boardId] ?? []
      const optimistic = swapWithNeighbor(snapshot, columnId, direction)
      if (optimistic === snapshot) {
        return
      }

      set((state) => ({
        columnsByBoard: { ...state.columnsByBoard, [boardId]: optimistic },
        isMovingColumn: true,
      }))

      void moveBoardColumn(boardId, columnId, direction)
        .catch(() => {
          // Откатываем, только если с тех пор список не пересобирали
          set((state) =>
            state.columnsByBoard[boardId] === optimistic
              ? { columnsByBoard: { ...state.columnsByBoard, [boardId]: snapshot } }
              : {},
          )
        })
        .finally(() => {
          set({ isMovingColumn: false })
        })
    },
    clearBoard: (boardId) => {
      requestIds.delete(boardId)
      set((state) => {
        const columnsByBoard = { ...state.columnsByBoard }
        const isLoadingByBoard = { ...state.isLoadingByBoard }
        const loadedBoards = { ...state.loadedBoards }
        const errorByBoard = { ...state.errorByBoard }
        delete columnsByBoard[boardId]
        delete isLoadingByBoard[boardId]
        delete loadedBoards[boardId]
        delete errorByBoard[boardId]
        return { columnsByBoard, isLoadingByBoard, loadedBoards, errorByBoard }
      })
    },
    reset: () => {
      requestIds.clear()
      set({
        columnsByBoard: {},
        isLoadingByBoard: {},
        loadedBoards: {},
        errorByBoard: {},
        isMovingColumn: false,
      })
    },
  }
})
