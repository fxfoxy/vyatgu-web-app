import { describe, expect, it } from 'vitest'

import { createRequestGuard } from './requestGuard'

describe('requestGuard', () => {
  it('последний запрос остаётся актуальным', () => {
    const guard = createRequestGuard()
    const isCurrent = guard.start()

    expect(isCurrent()).toBe(true)
  })

  it('предыдущий запрос устаревает после нового', async () => {
    const guard = createRequestGuard()
    const first = guard.start()
    const second = guard.start()

    expect(first()).toBe(false)
    expect(second()).toBe(true)
  })

  it('invalidate() устаревает текущий запрос', () => {
    const guard = createRequestGuard()
    const isCurrent = guard.start()

    guard.invalidate()

    expect(isCurrent()).toBe(false)
  })

  it('ключи не зависят друг от друга', () => {
    const guard = createRequestGuard()
    const board1 = guard.start(1)
    const board2 = guard.start(2)

    guard.invalidate(1)

    expect(board1()).toBe(false)
    expect(board2()).toBe(true)
  })

  it('invalidateAll() устаревает запросы по всем ключам', () => {
    const guard = createRequestGuard()
    const first = guard.start(1)
    const second = guard.start(2)

    guard.invalidateAll()

    expect(first()).toBe(false)
    expect(second()).toBe(false)
  })

  it('после invalidate новый запрос снова актуален', () => {
    const guard = createRequestGuard()
    const stale = guard.start()
    guard.invalidate()
    const fresh = guard.start()

    expect(stale()).toBe(false)
    expect(fresh()).toBe(true)
  })
})
