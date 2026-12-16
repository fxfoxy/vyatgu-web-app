import type { StateCreator } from 'zustand'
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

/**
 * Создаёт zustand-стор и подключает Redux DevTools.
 *
 * Каждому стору нужно уникальное имя — оно показывается в списке инстансов
 * расширения. В production-сборке middleware отключён, чтобы не тратить
 * время на сериализацию состояния.
 */
type DevStoreInitializer<T> = StateCreator<T, [['zustand/devtools', never]], []>

export function createDevStore<T>(name: string, initializer: DevStoreInitializer<T>) {
  return create<T>()(
    devtools(initializer, {
      name,
      enabled: import.meta.env.DEV,
    }),
  )
}
