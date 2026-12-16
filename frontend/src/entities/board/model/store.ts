import { ApiError, formatRequestError } from '@/shared/api'
import { createDevStore } from '@/shared/lib/dev-store'
import { createRequestGuard } from '@/shared/lib/request-guard'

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

const requestGuard = createRequestGuard()

export const useBoardStore = createDevStore<BoardStore>('boards', (set, get) => {
  const fetchBoards = async () => {
    const isCurrent = requestGuard.start()
    set({ isLoading: true, error: '' })

    try {
      const boards = await getBoards()
      if (isCurrent()) {
        set({ boards, hasLoaded: true })
      }
    } catch (requestError) {
      if (isCurrent()) {
        set({
          error: requestError instanceof ApiError ? formatRequestError(requestError) : LOAD_ERROR,
        })
      }
    } finally {
      if (isCurrent()) {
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
      requestGuard.invalidate()
      set({ boards: [], isLoading: false, hasLoaded: false, error: '' })
    },
  }
})
