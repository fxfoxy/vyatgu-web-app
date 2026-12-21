import { describe, expect, it } from 'vitest'

import { BOARD_TITLE_MAX_LENGTH, toBoardPayload, validateBoardForm } from './validation'

describe('validateBoardForm', () => {
  it('пустое название — ошибка обязательности', () => {
    expect(validateBoardForm({ title: '' })).toEqual({ title: 'Введите название доски' })
  })

  it('пробелы считаются пустой строкой', () => {
    expect(validateBoardForm({ title: '   ' })).toEqual({ title: 'Введите название доски' })
  })

  it('слишком длинное название — ошибка длины', () => {
    const result = validateBoardForm({ title: 'a'.repeat(BOARD_TITLE_MAX_LENGTH + 1) })

    expect(result.title).toContain(String(BOARD_TITLE_MAX_LENGTH))
  })

  it('граница длины: ровно максимум — валидно', () => {
    expect(validateBoardForm({ title: 'a'.repeat(BOARD_TITLE_MAX_LENGTH) })).toEqual({})
  })

  it('обычное название — без ошибок', () => {
    expect(validateBoardForm({ title: 'План проекта' })).toEqual({})
  })
})

describe('toBoardPayload', () => {
  it('обрезает пробелы по краям', () => {
    expect(toBoardPayload({ title: '  Доска  ' })).toEqual({ title: 'Доска' })
  })
})
