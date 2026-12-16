import {
  toColumnPayload,
  validateColumnForm,
  type BoardColumn,
  type ColumnFormValues,
} from '@/entities/column'
import { useBoardForm } from '@/shared/lib/form'

import { createColumn } from '../api'

type CreateColumnOptions = {
  boardId: number
  ordinalPosition: number
  onCreated: (column: BoardColumn) => void
}

export function useCreateColumnForm({ boardId, ordinalPosition, onCreated }: CreateColumnOptions) {
  const { setValue, ...form } = useBoardForm<ColumnFormValues>({
    initialValues: { title: '', color: null },
    validate: validateColumnForm,
    onSubmit: async (values) => {
      onCreated(
        await createColumn({
          board_id: boardId,
          ordinal_position: ordinalPosition,
          ...toColumnPayload(values),
        }),
      )
    },
  })

  return {
    ...form,
    setTitle: (value: string) => setValue('title', value),
    setColor: (value: string | null) => setValue('color', value),
  }
}
