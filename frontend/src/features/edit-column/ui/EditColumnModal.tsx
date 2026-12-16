import type { BoardColumn } from '@/entities/column'
import { Modal } from '@/shared/ui'

import { EditColumnForm } from './EditColumnForm'

type EditColumnModalProps = {
  isOpen: boolean
  boardId: number
  /** Колонка, которую редактируем. */
  column: BoardColumn | null
  onClose: () => void
  onUpdated: (column: BoardColumn) => void
}

export function EditColumnModal({
  isOpen,
  boardId,
  column,
  onClose,
  onUpdated,
}: EditColumnModalProps) {
  return (
    <Modal isOpen={isOpen} title="Изменить колонку" onClose={onClose}>
      {/* Форма монтируется только при открытии — так её состояние сбрасывается */}
      {isOpen && column !== null && (
        <EditColumnForm
          boardId={boardId}
          column={column}
          onUpdated={onUpdated}
          onCancel={onClose}
        />
      )}
    </Modal>
  )
}
