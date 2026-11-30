import type { DragEvent } from 'react'
import type { Card } from '../../../shared/types'

type CardItemProps = {
  card: Card
  /** Эта карточка сейчас перетаскивается. */
  isDragging: boolean
  /** Показывать индикатор вставки над этой карточкой. */
  showInsertionAbove: boolean
  onEdit: () => void
  onDelete: () => void
  onDragStart: (event: DragEvent<HTMLElement>) => void
  onDragEnd: () => void
  onDragOver: (event: DragEvent<HTMLElement>) => void
  onDrop: (event: DragEvent<HTMLElement>) => void
}

const iconButtonClasses =
  'grid size-6 shrink-0 place-items-center rounded text-sm leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500'

export function CardItem({
  card,
  isDragging,
  showInsertionAbove,
  onEdit,
  onDelete,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}: CardItemProps) {
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={[
        'relative flex cursor-grab flex-col gap-1.5 rounded-md border bg-white p-3 shadow-sm transition active:cursor-grabbing',
        isDragging ? 'border-indigo-300 opacity-40' : 'border-slate-200',
      ].join(' ')}
    >
      {showInsertionAbove && (
        <div
          aria-hidden
          className="absolute -top-[7px] left-0 right-0 h-1 rounded-full bg-indigo-500"
        />
      )}

      <div className="flex items-start gap-2">
        {card.color && (
          <span
            aria-hidden
            className="mt-1 size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: `#${card.color}` }}
          />
        )}
        <p className="min-w-0 flex-1 text-sm font-medium break-words text-slate-900">
          {card.title}
        </p>
      </div>

      {card.content && (
        <p className="text-xs whitespace-pre-wrap break-words text-slate-500 line-clamp-2">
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
          ✎
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Удалить карточку «${card.title}»`}
          className={iconButtonClasses}
        >
          ×
        </button>
      </div>
    </div>
  )
}
