import type { ReactNode } from 'react'
import type { BoardColumn } from '../../../shared/types'

type ColumnCardProps = {
  column: BoardColumn
  /** Можно ли сдвинуть колонку влево/вправо (края доски — false). */
  canMoveLeft: boolean
  canMoveRight: boolean
  onMoveLeft: () => void
  onMoveRight: () => void
  /** Тело колонки — карточки (собирается на странице). */
  children?: ReactNode
}

const arrowButtonClasses =
  'grid size-6 shrink-0 place-items-center rounded text-base leading-none text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent'

export function ColumnCard({
  column,
  canMoveLeft,
  canMoveRight,
  onMoveLeft,
  onMoveRight,
  children,
}: ColumnCardProps) {
  return (
    <article className="flex h-full flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <header className="flex items-center gap-1.5">
        {column.color && (
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: `#${column.color}` }}
          />
        )}
        <h2 className="min-w-0 flex-1 text-sm font-semibold break-words text-slate-900">
          {column.title}
        </h2>

        <div className="flex shrink-0 gap-0.5">
          <button
            type="button"
            onClick={onMoveLeft}
            disabled={!canMoveLeft}
            aria-label={`Сдвинуть колонку «${column.title}» влево`}
            className={arrowButtonClasses}
          >
            ‹
          </button>
          <button
            type="button"
            onClick={onMoveRight}
            disabled={!canMoveRight}
            aria-label={`Сдвинуть колонку «${column.title}» вправо`}
            className={arrowButtonClasses}
          >
            ›
          </button>
        </div>
      </header>

      {children}
    </article>
  )
}
