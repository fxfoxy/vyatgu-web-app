import { useEffect } from 'react'

import { useShallow } from 'zustand/react/shallow'

import { useBoardStore } from './store'

export function useBoards() {
  const { boards, isLoading, hasLoaded, error, reload, addBoard, updateBoard } = useBoardStore(
    useShallow((state) => ({
      boards: state.boards,
      isLoading: state.isLoading,
      hasLoaded: state.hasLoaded,
      error: state.error,
      reload: state.reload,
      addBoard: state.addBoard,
      updateBoard: state.updateBoard,
    })),
  )

  useEffect(() => {
    void useBoardStore.getState().load()
  }, [])

  return {
    boards,
    // До первого успешного ответа показываем загрузку, а не «нет досок».
    isLoading: isLoading || (!hasLoaded && !error),
    error,
    reload,
    addBoard,
    updateBoard,
  }
}
