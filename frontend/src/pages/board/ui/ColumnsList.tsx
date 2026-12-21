import type { ReactNode } from 'react'

import { Plus } from 'lucide-react'

import type { BoardColumn } from '@/entities/column'
import { ColumnCard } from '@/entities/column'
import { Alert, Button } from '@/shared/ui'

type ColumnsListProps = {
  columns: BoardColumn[]
  isLoading: boolean
  error: string
  canAddColumn: boolean
  /** Идёт перемещение колонки — стрелки временно отключены. */
  isMovingColumn: boolean
  onRetry: () => void
  onCreate: () => void
  onMoveColumn: (columnId: number, direction: -1 | 1) => void
  onEditColumn: (column: BoardColumn) => void
  /** Тело колонки (карточки) — композиция на стороне страницы. */
  renderColumnBody: (column: BoardColumn) => ReactNode
}

export function ColumnsList({
  columns,
  isLoading,
  error,
  canAddColumn,
  isMovingColumn,
  onRetry,
  onCreate,
  onMoveColumn,
  onEditColumn,
  renderColumnBody,
}: ColumnsListProps) {
  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-hidden" aria-busy="true">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-40 w-72 shrink-0 animate-pulse rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert message={error} />
        <Button variant="secondary" onClick={onRetry}>
          Повторить
        </Button>
      </div>
    )
  }

  if (columns.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          В доске пока нет колонок
        </h2>
        <p className="max-w-md text-slate-600 dark:text-slate-400">
          Добавьте первую колонку, чтобы начать работу.
        </p>
        <Button onClick={onCreate}>Добавить колонку</Button>
      </div>
    )
  }

  return (
    <div className="-mx-4 flex flex-1 flex-col overflow-x-auto px-4 pb-2">
      <ul className="flex flex-1 items-stretch gap-4">
        {columns.map((column, index) => (
          <li key={column.column_id} className="w-72 shrink-0">
            <ColumnCard
              column={column}
              canMoveLeft={index > 0 && !isMovingColumn}
              canMoveRight={index < columns.length - 1 && !isMovingColumn}
              onMoveLeft={() => onMoveColumn(column.column_id, -1)}
              onMoveRight={() => onMoveColumn(column.column_id, 1)}
              onEdit={() => onEditColumn(column)}
            >
              {renderColumnBody(column)}
            </ColumnCard>
          </li>
        ))}

        <li className="w-72 shrink-0">
          {canAddColumn ? (
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white/60 px-3 py-4 text-sm font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
            >
              <Plus size={16} aria-hidden /> Добавить колонку
            </button>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white/60 px-3 py-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
              Достигнут лимит колонок (33)
            </p>
          )}
        </li>
      </ul>
    </div>
  )
}
