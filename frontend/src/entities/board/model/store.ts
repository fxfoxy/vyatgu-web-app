import { create } from 'zustand'

import { ApiError, formatRequestError } from '@/shared/api'

import { getBoards } from '../api'
import type { Board } from './types'

const LOAD_ERROR = 'Не удалось загрузить доски. Попробуйте ещё раз'

type BoardStore = {
  boards: Board[]
  isLoading: boolean
  hasLoaded: boolean
  error: string
  load: () => Promise<void>
  reload: () => Promise<void>
  addBoard: (board: Board) => void
  updateBoard: (board: Board) => void
  removeBoard: (boardId: number) => void
  reset: () => void
}

/** Токен последнего запроса: ответы устаревших запросов игнорируем. */
let requestId = 0

export const useBoardStore = create<BoardStore>((set, get) => {
  const fetchBoards = async () => {
    const currentRequest = ++requestId
    set({ isLoading: true, error: '' })

    try {
      const boards = await getBoards()
      if (currentRequest === requestId) {
        set({ boards, hasLoaded: true })
      }
    } catch (requestError) {
      if (currentRequest === requestId) {
        set({
          error: requestError instanceof ApiError ? formatRequestError(requestError) : LOAD_ERROR,
        })
      }
    } finally {
      if (currentRequest === requestId) {
        set({ isLoading: false })
      }
    }
  }

  return {
    boards: [],
    isLoading: false,
    hasLoaded: false,
    error: '',
    load: async () => {
      if (get().hasLoaded || get().isLoading) {
        return
      }
      await fetchBoards()
    },
    reload: fetchBoards,
    addBoard: (board) => set((state) => ({ boards: [board, ...state.boards] })),
    updateBoard: (board) =>
      set((state) => ({
        boards: state.boards.map((item) => (item.board_id === board.board_id ? board : item)),
      })),
    removeBoard: (boardId) =>
      set((state) => ({
        boards: state.boards.filter((item) => item.board_id !== boardId),
      })),
    reset: () => {
      requestId += 1
      set({ boards: [], isLoading: false, hasLoaded: false, error: '' })
    },
  }
})
