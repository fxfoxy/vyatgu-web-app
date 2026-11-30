/**
 * Карточка — в том виде, в каком её отдаёт бэкенд
 * (см. модель Card в app/src/Library/Database).
 */
export type Card = {
  card_id: number
  board_id: number
  column_id: number
  /** Позиция карточки в колонке, начиная с 0. */
  sort_index: number
  title: string
  content: string | null
  /** 6 символов hex без '#': например '6366f1'. */
  color: string | null
  is_archived: boolean
  created_datetime: string
  updated_datetime: string | null
}

/**
 * Что сейчас перетаскивается (drag-and-drop карточек).
 */
export type CardDragState = {
  card_id: number
  column_id: number
}

/**
 * Куда перетащили: индекс вставки в колонке.
 */
export type CardDropTarget = {
  column_id: number
  index: number
}
