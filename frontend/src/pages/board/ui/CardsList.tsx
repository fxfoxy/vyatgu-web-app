import { Droppable } from '@hello-pangea/dnd'
import { Plus } from 'lucide-react'

import type { Card } from '@/entities/card'
import { CardItem } from '@/entities/card'
import type { BoardColumn } from '@/entities/column'

type CardsListProps = {
  column: BoardColumn
  /** Карточки колонки, отсортированные по sort_index. */
  cards: Card[]
  onAddCard: () => void
  onEditCard: (card: Card) => void
  onDeleteCard: (card: Card) => void
}

export function CardsList({ column, cards, onAddCard, onEditCard, onDeleteCard }: CardsListProps) {
  return (
    <Droppable droppableId={String(column.column_id)} type="CARD">
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className={[
            'flex min-h-24 flex-1 flex-col gap-1.5 rounded-md border p-2 transition',
            snapshot.isDraggingOver
              ? 'border-indigo-300 bg-indigo-50/60 dark:border-indigo-600 dark:bg-indigo-950/40'
              : 'border-dashed border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800/60',
          ].join(' ')}
        >
          {cards.length === 0 && !snapshot.isDraggingOver && (
            <div className="flex flex-1 items-center justify-center p-2">
              <button
                type="button"
                onClick={onAddCard}
                className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-500 transition hover:border-indigo-300 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-600 dark:text-slate-400 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
              >
                <Plus size={16} aria-hidden />
                Добавить карточку
              </button>
            </div>
          )}

          {cards.map((card, index) => (
            <CardItem
              key={card.card_id}
              card={card}
              index={index}
              onEdit={() => onEditCard(card)}
              onDelete={() => onDeleteCard(card)}
            />
          ))}

          {provided.placeholder}
        </div>
      )}
    </Droppable>
  )
}
