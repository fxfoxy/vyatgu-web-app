import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { DragDropContext, type DropResult } from '@hello-pangea/dnd'
import { ArrowLeft } from 'lucide-react'

import type { Board } from '@/entities/board'
import { useBoardCards } from '@/entities/card'
import type { Card } from '@/entities/card'
import { useBoardColumns } from '@/entities/column'
import type { BoardColumn } from '@/entities/column'
import { CreateCardModal } from '@/features/create-card'
import { CreateColumnModal } from '@/features/create-column'
import { DeleteBoardModal } from '@/features/delete-board'
import { CardDeleteModal } from '@/features/delete-card'
import { EditBoardModal } from '@/features/edit-board'
import { EditCardModal } from '@/features/edit-card'
import { EditColumnModal } from '@/features/edit-column'
import { Alert, Button } from '@/shared/ui'

import { CardsList } from './CardsList'
import { ColumnsList } from './ColumnsList'

type BoardViewProps = {
  board: Board
  onBoardUpdated: (board: Board) => void
}

export function BoardView({ board, onBoardUpdated }: BoardViewProps) {
  const navigate = useNavigate()

  const {
    columns,
    isLoading,
    error,
    reload,
    addColumn,
    updateColumn,
    moveColumn,
    isMovingColumn,
    nextOrdinal,
    canAddColumn,
  } = useBoardColumns(board.board_id)

  const {
    cardsByColumn,
    error: cardsError,
    reload: reloadCards,
    operationError,
    clearOperationError,
    moveCard,
    createCardInColumn,
    updateCard,
    removeCard,
  } = useBoardCards(board.board_id)

  const [isCreatingColumn, setIsCreatingColumn] = useState(false)
  const [isEditingBoard, setIsEditingBoard] = useState(false)
  const [isDeletingBoard, setIsDeletingBoard] = useState(false)

  // Модалки колонок и карточек
  const [editingColumn, setEditingColumn] = useState<BoardColumn | null>(null)
  const [creatingForColumn, setCreatingForColumn] = useState<BoardColumn | null>(null)
  const [editingCard, setEditingCard] = useState<Card | null>(null)
  const [deletingCard, setDeletingCard] = useState<Card | null>(null)

  const handleColumnCreated = (column: BoardColumn) => {
    addColumn(column)
    setIsCreatingColumn(false)
  }

  /** Нативная сортировка карточек: библиотека отдаёт source/destination в терминах индексов. */
  const handleDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result

    if (!destination) {
      return
    }

    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return
    }

    moveCard(Number(draggableId), Number(destination.droppableId), destination.index)
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            <ArrowLeft size={16} aria-hidden />
            Мои доски
          </Link>
          <h1 className="text-2xl font-semibold break-words text-slate-900 dark:text-slate-100">
            {board.title}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setIsCreatingColumn(true)} disabled={!canAddColumn}>
            Добавить колонку
          </Button>
          <Button variant="secondary" onClick={() => setIsEditingBoard(true)}>
            Изменить
          </Button>
          <Button variant="danger" onClick={() => setIsDeletingBoard(true)}>
            Удалить доску
          </Button>
        </div>
      </div>

      {operationError && (
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <Alert message={operationError} />
          </div>
          <Button variant="secondary" onClick={clearOperationError} className="shrink-0">
            Скрыть
          </Button>
        </div>
      )}

      {!operationError && cardsError && (
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <Alert message={cardsError} />
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              clearOperationError()
              reloadCards()
            }}
            className="shrink-0"
          >
            Повторить
          </Button>
        </div>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <ColumnsList
          columns={columns}
          isLoading={isLoading}
          error={error}
          canAddColumn={canAddColumn}
          isMovingColumn={isMovingColumn}
          onRetry={reload}
          onCreate={() => setIsCreatingColumn(true)}
          onMoveColumn={moveColumn}
          onEditColumn={setEditingColumn}
          renderColumnBody={(column) => (
            <CardsList
              column={column}
              cards={cardsByColumn[column.column_id] ?? []}
              onAddCard={() => setCreatingForColumn(column)}
              onEditCard={setEditingCard}
              onDeleteCard={setDeletingCard}
            />
          )}
        />
      </DragDropContext>

      <CreateColumnModal
        isOpen={isCreatingColumn}
        boardId={board.board_id}
        ordinalPosition={nextOrdinal ?? 0}
        onClose={() => setIsCreatingColumn(false)}
        onCreated={handleColumnCreated}
      />

      <EditColumnModal
        isOpen={editingColumn !== null}
        boardId={board.board_id}
        column={editingColumn}
        onClose={() => setEditingColumn(null)}
        onUpdated={(column) => {
          updateColumn(column)
          setEditingColumn(null)
        }}
      />

      <EditBoardModal
        isOpen={isEditingBoard}
        board={board}
        onClose={() => setIsEditingBoard(false)}
        onUpdated={(updatedBoard) => {
          onBoardUpdated(updatedBoard)
          setIsEditingBoard(false)
        }}
      />

      <DeleteBoardModal
        isOpen={isDeletingBoard}
        board={board}
        onClose={() => setIsDeletingBoard(false)}
        onDeleted={() => {
          setIsDeletingBoard(false)
          navigate('/')
        }}
      />

      <CreateCardModal
        isOpen={creatingForColumn !== null}
        column={creatingForColumn}
        createCardInColumn={createCardInColumn}
        onClose={() => setCreatingForColumn(null)}
        onCreated={() => setCreatingForColumn(null)}
      />

      <EditCardModal
        isOpen={editingCard !== null}
        card={editingCard}
        updateCard={updateCard}
        onClose={() => setEditingCard(null)}
        onUpdated={() => setEditingCard(null)}
      />

      <CardDeleteModal
        isOpen={deletingCard !== null}
        card={deletingCard}
        onDelete={async () => {
          if (deletingCard) {
            await removeCard(deletingCard)
          }
        }}
        onClose={() => setDeletingCard(null)}
        onDeleted={() => setDeletingCard(null)}
      />
    </div>
  )
}
