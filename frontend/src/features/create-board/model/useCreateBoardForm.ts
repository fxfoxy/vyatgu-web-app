import {
  toBoardPayload,
  validateBoardForm,
  type Board,
  type BoardFormValues,
} from '@/entities/board'
import { useBoardForm } from '@/shared/lib/form'

import { createBoard } from '../api'

export function useCreateBoardForm(onCreated: (board: Board) => void) {
  const { setValue, ...form } = useBoardForm<BoardFormValues>({
    initialValues: { title: '' },
    validate: validateBoardForm,
    onSubmit: async (values) => {
      onCreated(await createBoard(toBoardPayload(values)))
    },
  })

  return { ...form, setTitle: (value: string) => setValue('title', value) }
}
