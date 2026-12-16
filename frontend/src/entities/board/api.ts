import { request } from '@/shared/api'

import type { Board } from './model/types'

/**
 * Список досок текущего пользователя.
 */
export async function getBoards(): Promise<Board[]> {
  const data = await request<{ boards: Board[] }>('/api/frontend/boards')
  return data.boards
}
