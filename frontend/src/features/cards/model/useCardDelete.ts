import { useState } from 'react'
import { ApiError, formatRequestError } from '../../../shared/lib/api'

/**
 * Состояние формы удаления карточки: loading кнопки + ошибка.
 * Само действие удаления приходит снаружи — общий useBoardCards
 * сам делает оптимистичное обновление списка.
 */
export function useCardDelete(onDelete: () => Promise<void>, onDeleted: () => void) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setError('')
    setIsSubmitting(true)

    try {
      await onDelete()
      onDeleted()
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? formatRequestError(requestError)
          : 'Не удалось удалить карточку. Попробуйте ещё раз',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return { isSubmitting, error, submit }
}
