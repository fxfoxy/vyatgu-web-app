/** Ключ, для которого считается версия запроса (например, boardId). */
type RequestKey = number | undefined

/**
 * Защита от устаревших ответов.
 *
 * `start()` выдаёт проверку «это всё ещё последний запрос?». Если за время
 * запроса был начат новый запрос по тому же ключу или состояние
 * инвалидировано через `invalidate()`, проверка вернёт `false` — и ответ
 * нужно проигнорировать, чтобы он не затёр более свежие данные.
 *
 * Версии только растут и никогда не сбрасываются в ноль, поэтому старый
 * запрос не может случайно совпасть с новым.
 */
export type RequestGuard = {
  /** Начать новый запрос и получить проверку его актуальности. */
  start: (key?: RequestKey) => () => boolean
  /** Пометить все текущие запросы по ключу устаревшими. */
  invalidate: (key?: RequestKey) => void
  /** Пометить устаревшими запросы по всем ключам. */
  invalidateAll: () => void
}

export function createRequestGuard(): RequestGuard {
  const versions = new Map<RequestKey, number>()

  const bump = (key: RequestKey): number => {
    const version = (versions.get(key) ?? 0) + 1
    versions.set(key, version)
    return version
  }

  return {
    start: (key) => {
      const version = bump(key)
      return () => versions.get(key) === version
    },
    invalidate: (key) => {
      bump(key)
    },
    invalidateAll: () => {
      for (const key of versions.keys()) {
        bump(key)
      }
    },
  }
}
