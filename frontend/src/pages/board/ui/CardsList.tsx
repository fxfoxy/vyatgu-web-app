import type { DragEvent } from 'react'
import type { BoardColumn } from '@/entities/column'
import type { Card, CardDragState, CardDropTarget } from '@/entities/card'
import { CardItem } from '@/entities/card'

type CardsListProps = {
  column: BoardColumn
  /** Карточки колонки, отсортированные по sort_index. */
  cards: Card[]
  drag: CardDragState | null
  dropTarget: CardDropTarget | null
  onAddCard: () => void
  onEditCard: (card: Card) => void
  onDeleteCard: (card: Card) => void
  onCardDragStart: (cardId: number, columnId: number) => void
  onCardDragEnd: () => void
  onCardDragOver: (columnId: number, index: number) => void
  onCardDragLeave: (columnId: number) => void
  onCardDrop: (cardId: number, columnId: number, index: number) => void
}

export function CardsList({
  column,
  cards,
  drag,
  dropTarget,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onCardDragStart,
  onCardDragEnd,
  onCardDragOver,
  onCardDragLeave,
  onCardDrop,
}: CardsListProps) {
  const draggedCardId = drag?.card_id ?? null
  const isDropHovered = drag !== null && dropTarget?.column_id === column.column_id

  // Позиция вставки может оказаться за последней карточкой — индикатор в конце
  const showInsertionAtEnd = isDropHovered && dropTarget.index >= cards.length

  const handleBodyDragOver = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    // Пустое место под карточками — вставка в конец списка
    onCardDragOver(column.column_id, cards.length)
  }

  const handleBodyDragLeave = (event: DragEvent<HTMLElement>) => {
    // Ушли за пределы колонки (relatedTarget = null — курсор вышел из окна)
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      onCardDragLeave(column.column_id)
    }
  }

  const handleBodyDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    if (draggedCardId !== null) {
      onCardDrop(draggedCardId, column.column_id, cards.length)
    }
  }

  return (
    <div
      onDragOver={handleBodyDragOver}
      onDragLeave={handleBodyDragLeave}
      onDrop={handleBodyDrop}
      className={[
        'flex min-h-24 flex-col gap-1.5 rounded-md border p-2 transition',
        isDropHovered
          ? 'border-indigo-300 bg-indigo-50/60'
          : 'border-dashed border-slate-300 bg-white',
      ].join(' ')}
    >
      {cards.length === 0 && drag === null && (
        <div className="flex flex-1 items-center justify-center p-2">
          <button
            type="button"
            onClick={onAddCard}
            className="rounded-md border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-500 transition hover:border-indigo-300 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            + Добавить карточку
          </button>
        </div>
      )}

      {cards.map((card, index) => (
        <CardItem
          key={card.card_id}
          card={card}
          isDragging={draggedCardId === card.card_id}
          showInsertionAbove={isDropHovered && dropTarget.index === index}
          onEdit={() => onEditCard(card)}
          onDelete={() => onDeleteCard(card)}
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = 'move'
            event.dataTransfer.setData('text/plain', String(card.card_id))
            onCardDragStart(card.card_id, column.column_id)
          }}
          onDragEnd={onCardDragEnd}
          onDragOver={(event) => {
            event.preventDefault()
            event.stopPropagation()
            event.dataTransfer.dropEffect = 'move'
            const rect = event.currentTarget.getBoundingClientRect()
            // Верхняя/нижняя половина карточки — вставка до или после неё
            const targetIndex = event.clientY < rect.top + rect.height / 2 ? index : index + 1
            onCardDragOver(column.column_id, targetIndex)
          }}
          onDrop={(event) => {
            event.preventDefault()
            event.stopPropagation()
            if (draggedCardId === null) {
              return
            }
            const rect = event.currentTarget.getBoundingClientRect()
            const targetIndex = event.clientY < rect.top + rect.height / 2 ? index : index + 1
            onCardDrop(draggedCardId, column.column_id, targetIndex)
          }}
        />
      ))}

      {showInsertionAtEnd && <div aria-hidden className="h-1 rounded-full bg-indigo-500" />}
    </div>
  )
}
