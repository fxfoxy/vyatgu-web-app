import type { Card } from '@/entities/card'
import { Alert, Button, Modal } from '@/shared/ui'

import { useCardDelete } from '../model/useCardDelete'

type CardDeleteModalProps = {
  isOpen: boolean
  card: Card | null
  /** Действие удаления из useBoardCards (оптимистичное обновление + API). */
  onDelete: () => Promise<void>
  onClose: () => void
  onDeleted: () => void
}

export function CardDeleteModal({
  isOpen,
  card,
  onDelete,
  onClose,
  onDeleted,
}: CardDeleteModalProps) {
  return (
    <Modal isOpen={isOpen} title="Удалить карточку?" onClose={onClose}>
      {isOpen && card !== null && (
        <CardDeleteContent
          card={card}
          onDelete={onDelete}
          onCancel={onClose}
          onDeleted={onDeleted}
        />
      )}
    </Modal>
  )
}

type CardDeleteContentProps = {
  card: Card
  onDelete: () => Promise<void>
  onCancel: () => void
  onDeleted: () => void
}

function CardDeleteContent({ card, onDelete, onCancel, onDeleted }: CardDeleteContentProps) {
  const { isSubmitting, error, submit } = useCardDelete(onDelete, onDeleted)

  return (
    <div className="flex flex-col gap-4">
      <Alert message={error} />

      <p className="text-sm text-slate-600 dark:text-slate-400">
        Карточка «{card.title}» будет удалена. Это действие нельзя отменить.
      </p>

      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Отмена
        </Button>
        <Button
          variant="danger"
          isLoading={isSubmitting}
          onClick={() => {
            void submit()
          }}
        >
          Удалить
        </Button>
      </div>
    </div>
  )
}
