import { CardFormFields, type Card, type CardPayload } from '@/entities/card'
import type { BoardColumn } from '@/entities/column'
import { Alert, Button, Modal } from '@/shared/ui'

import { useCreateCardForm } from '../model/useCreateCardForm'

type CreateCardModalProps = {
  isOpen: boolean
  /** Колонка, в которую попадёт новая карточка. */
  column: BoardColumn | null
  createCardInColumn: (columnId: number, input: CardPayload) => Promise<Card>
  onClose: () => void
  onCreated: (card: Card) => void
}

export function CreateCardModal({
  isOpen,
  column,
  createCardInColumn,
  onClose,
  onCreated,
}: CreateCardModalProps) {
  return (
    <Modal isOpen={isOpen} title="Новая карточка" onClose={onClose}>
      {/* Форма монтируется только при открытии — так её состояние сбрасывается */}
      {isOpen && column !== null && (
        <CreateCardForm
          column={column}
          createCardInColumn={createCardInColumn}
          onCreated={onCreated}
          onCancel={onClose}
        />
      )}
    </Modal>
  )
}

type CreateCardFormProps = {
  column: BoardColumn
  createCardInColumn: (columnId: number, input: CardPayload) => Promise<Card>
  onCreated: (card: Card) => void
  onCancel: () => void
}

function CreateCardForm({ column, createCardInColumn, onCreated, onCancel }: CreateCardFormProps) {
  const { values, errors, formError, isSubmitting, setValue, submit } = useCreateCardForm(
    column.column_id,
    createCardInColumn,
    onCreated,
  )

  return (
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <Alert message={formError} />

      <CardFormFields
        values={values}
        errors={errors}
        onTitleChange={(value) => setValue('title', value)}
        onContentChange={(value) => setValue('content', value)}
        onColorChange={(value) => setValue('color', value)}
      />

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Отмена
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Создать
        </Button>
      </div>
    </form>
  )
}
