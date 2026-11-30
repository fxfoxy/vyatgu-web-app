import { request, type Board } from '@/shared/api'

/**
 * Список досок текущего пользователя.
 */
export async function getBoards(): Promise<Board[]> {
  const data = await request<{ boards: Board[] }>('/api/frontend/boards')
  return data.boards
}
