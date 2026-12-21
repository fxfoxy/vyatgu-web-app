import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Размонтируем компоненты после каждого теста
afterEach(() => {
  cleanup()
})
