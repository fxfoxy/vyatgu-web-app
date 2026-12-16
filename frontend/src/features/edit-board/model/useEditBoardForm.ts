import {
  toBoardPayload,
  validateBoardForm,
  type Board,
  type BoardFormValues,
} from '@/entities/board'
import { useBoardForm } from '@/shared/lib/form'

import { editBoard } from '../api'

type EditBoardOptions = {
  board: Board
  onUpdated: (board: Board) => void
}

export function useEditBoardForm({ board, onUpdated }: EditBoardOptions) {
  const { setValue, ...form } = useBoardForm<BoardFormValues>({
    initialValues: { title: board.title },
    validate: validateBoardForm,
    onSubmit: async (values) => {
      onUpdated(await editBoard({ board_id: board.board_id, ...toBoardPayload(values) }))
    },
  })

  return { ...form, setTitle: (value: string) => setValue('title', value) }
}
