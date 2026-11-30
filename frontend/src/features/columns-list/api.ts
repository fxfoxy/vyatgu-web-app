import { request } from '../../shared/lib/api'
import type { BoardColumn } from '../../shared/types'

/**
 * Колонки доски. Бэкенд отдаёт их через GET с board_id в query
 * и сортирует по ordinal_position ASC.
 */
export async function getBoardColumns(boardId: number): Promise<BoardColumn[]> {
  const data = await request<{ board_columns: BoardColumn[] }>('/api/frontend/board-columns', {
    query: { board_id: boardId },
  })
  return data.board_columns
}

/**
 * Подвигает колонку на одну позицию левее/правее (своп с соседней).
 */
export async function moveBoardColumn(
  boardId: number,
  columnId: number,
  direction: -1 | 1,
): Promise<void> {
  const path =
    direction === -1
      ? '/api/frontend/move-board-column-left'
      : '/api/frontend/move-board-column-right'

  await request(path, {
    method: 'POST',
    body: { board_id: boardId, column_id: columnId },
  })
}
