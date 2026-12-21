import { Draggable } from '@hello-pangea/dnd'
import { Pencil, Trash2 } from 'lucide-react'

import type { Card } from '../model/types'

type CardItemProps = {
  card: Card
  /** Позиция в колонке — нужна библиотеке drag & drop. */
  index: number
  onEdit: () => void
  onDelete: () => void
}

const iconButtonClasses =
  'grid size-6 shrink-0 place-items-center rounded text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-slate-200'

export function CardItem({ card, index, onEdit, onDelete }: CardItemProps) {
  return (
    <Draggable draggableId={String(card.card_id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={[
            'relative flex cursor-grab flex-col gap-1.5 rounded-md border bg-white p-3 shadow-sm transition active:cursor-grabbing dark:bg-slate-800',
            snapshot.isDragging
              ? 'border-indigo-300 shadow-lg dark:border-indigo-500'
              : 'border-slate-200 dark:border-slate-700',
          ].join(' ')}
        >
          <div className="flex items-start gap-2">
            {card.color && (
              <span
                aria-hidden
                className="mt-1 size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: `#${card.color}` }}
              />
            )}
            <p className="min-w-0 flex-1 text-sm font-medium break-words text-slate-900 dark:text-slate-100">
              {card.title}
            </p>
          </div>

          {card.content && (
            <p className="line-clamp-2 text-xs whitespace-pre-wrap break-words text-slate-500 dark:text-slate-400">
              {card.content}
            </p>
          )}

          <div className="flex gap-1">
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Редактировать карточку «${card.title}»`}
              className={iconButtonClasses}
            >
              <Pencil size={14} aria-hidden />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Удалить карточку «${card.title}»`}
              className={iconButtonClasses}
            >
              <Trash2 size={14} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </Draggable>
  )
}
