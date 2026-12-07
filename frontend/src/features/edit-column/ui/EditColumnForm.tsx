import { COLUMN_TITLE_MAX_LENGTH, type BoardColumn } from '@/entities/column'
import { Alert, Button, ColorSwitchPicker, Input } from '@/shared/ui'

import { useEditColumnForm } from '../model/useEditColumnForm'

type EditColumnFormProps = {
  boardId: number
  column: BoardColumn
  onUpdated: (column: BoardColumn) => void
  onCancel: () => void
}

export function EditColumnForm({ boardId, column, onUpdated, onCancel }: EditColumnFormProps) {
  const { values, errors, formError, isSubmitting, setTitle, setColor, submit } = useEditColumnForm(
    { boardId, column, onUpdated },
  )

  return (
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <Alert message={formError} />

      <Input
        name="title"
        label="Название"
        value={values.title}
        onChange={(_, value) => setTitle(value)}
        error={errors.title}
        placeholder="Например, В работе"
        maxLength={COLUMN_TITLE_MAX_LENGTH}
        autoFocus
      />

      <ColorSwitchPicker value={values.color} onChange={setColor} error={errors.color} />

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Отмена
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Сохранить
        </Button>
      </div>
    </form>
  )
}
