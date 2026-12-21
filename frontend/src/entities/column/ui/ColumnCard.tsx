import type { ReactNode } from 'react'

import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react'

import type { BoardColumn } from '../model/types'

type ColumnCardProps = {
  column: BoardColumn
  /** Можно ли сдвинуть колонку влево/вправо (края доски — false). */
  canMoveLeft: boolean
  canMoveRight: boolean
  onMoveLeft: () => void
  onMoveRight: () => void
  onEdit: () => void
  /** Тело колонки — карточки (собирается на странице). */
  children?: ReactNode
}

const buttonClasses =
  'grid size-6 shrink-0 place-items-center rounded text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200 dark:disabled:hover:bg-transparent'

export function ColumnCard({
  column,
  canMoveLeft,
  canMoveRight,
  onMoveLeft,
  onMoveRight,
  onEdit,
  children,
}: ColumnCardProps) {
  return (
    <article className="flex h-full flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
      <header className="flex items-center gap-1.5">
        {column.color && (
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: `#${column.color}` }}
          />
        )}
        <h2 className="min-w-0 flex-1 text-sm font-semibold break-words text-slate-900 dark:text-slate-100">
          {column.title}
        </h2>

        <div className="flex shrink-0 gap-0.5">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Редактировать колонку «${column.title}»`}
            className={buttonClasses}
          >
            <Pencil size={14} aria-hidden />
          </button>
          <button
            type="button"
            onClick={onMoveLeft}
            disabled={!canMoveLeft}
            aria-label={`Сдвинуть колонку «${column.title}» влево`}
            className={buttonClasses}
          >
            <ChevronLeft size={16} aria-hidden />
          </button>
          <button
            type="button"
            onClick={onMoveRight}
            disabled={!canMoveRight}
            aria-label={`Сдвинуть колонку «${column.title}» вправо`}
            className={buttonClasses}
          >
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
      </header>

      {children}
    </article>
  )
}
