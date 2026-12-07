import { CardFormFields, type Card, type CardPayload } from '@/entities/card'
import { Alert, Button, Modal } from '@/shared/ui'

import { useEditCardForm } from '../model/useEditCardForm'

type EditCardModalProps = {
  isOpen: boolean
  /** Карточка, которую редактируем. */
  card: Card | null
  updateCard: (cardId: number, input: CardPayload) => Promise<Card>
  onClose: () => void
  onUpdated: (card: Card) => void
}

export function EditCardModal({
  isOpen,
  card,
  updateCard,
  onClose,
  onUpdated,
}: EditCardModalProps) {
  return (
    <Modal isOpen={isOpen} title="Изменить карточку" onClose={onClose}>
      {/* Форма монтируется только при открытии — так её состояние сбрасывается */}
      {isOpen && card !== null && (
        <EditCardForm
          card={card}
          updateCard={updateCard}
          onUpdated={onUpdated}
          onCancel={onClose}
        />
      )}
    </Modal>
  )
}

type EditCardFormProps = {
  card: Card
  updateCard: (cardId: number, input: CardPayload) => Promise<Card>
  onUpdated: (card: Card) => void
  onCancel: () => void
}

function EditCardForm({ card, updateCard, onUpdated, onCancel }: EditCardFormProps) {
  const { values, errors, formError, isSubmitting, setValue, submit } = useEditCardForm(
    card,
    updateCard,
    onUpdated,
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
          Сохранить
        </Button>
      </div>
    </form>
  )
}
