import type { BoardColumn } from '@/entities/column'
import { request } from '@/shared/api'

export type EditColumnInput = {
  board_id: number
  column_id: number
  title: string
  /** 'rrggbb' без '#' или null — «без цвета». */
  color: string | null
}

export async function editColumn(input: EditColumnInput): Promise<BoardColumn> {
  return request<BoardColumn>('/api/frontend/edit-board-column', {
    method: 'POST',
    body: input,
  })
}
