import { useState } from 'react'

import { useBoardStore } from '@/entities/board'
import { useCardStore } from '@/entities/card'
import { useColumnStore } from '@/entities/column'
import { ApiError, formatRequestError } from '@/shared/api'

import { deleteBoard } from '../api'

export function useDeleteBoard(boardId: number, onDeleted: () => void) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setError('')
    setIsSubmitting(true)

    try {
      await deleteBoard(boardId)
      // Доска и её данные удалены на бэкенде — чистим и клиентский кеш.
      useBoardStore.getState().removeBoard(boardId)
      useColumnStore.getState().clearBoard(boardId)
      useCardStore.getState().clearBoard(boardId)
      onDeleted()
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? formatRequestError(requestError)
          : 'Не удалось удалить доску. Попробуйте ещё раз',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return { isSubmitting, error, submit }
}
