import type { BoardColumn } from '@/entities/column'
import { request } from '@/shared/api'

export type CreateColumnInput = {
  board_id: number
  ordinal_position: number
  title: string
  /** 'rrggbb' без '#' или null — «без цвета». */
  color: string | null
}

export async function createColumn(input: CreateColumnInput): Promise<BoardColumn> {
  return request<BoardColumn>('/api/frontend/create-board-column', {
    method: 'POST',
    body: input,
  })
}
