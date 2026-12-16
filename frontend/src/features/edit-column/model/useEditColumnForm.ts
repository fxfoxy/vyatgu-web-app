import {
  toColumnPayload,
  validateColumnForm,
  type BoardColumn,
  type ColumnFormValues,
} from '@/entities/column'
import { useBoardForm } from '@/shared/lib/form'

import { editColumn } from '../api'

type EditColumnOptions = {
  boardId: number
  column: BoardColumn
  onUpdated: (column: BoardColumn) => void
}

export function useEditColumnForm({ boardId, column, onUpdated }: EditColumnOptions) {
  const { setValue, ...form } = useBoardForm<ColumnFormValues>({
    initialValues: { title: column.title, color: column.color },
    validate: validateColumnForm,
    onSubmit: async (values) => {
      onUpdated(
        await editColumn({
          board_id: boardId,
          column_id: column.column_id,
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
