import { fieldError, validateRequiredText } from '@/shared/lib/validation'

export const BOARD_TITLE_MAX_LENGTH = 255

/** Значения формы доски. */
export type BoardFormValues = {
  title: string
}

/** Поля доски в том виде, в каком их ждёт API. */
export type BoardPayload = {
  title: string
}

export function toBoardPayload(values: BoardFormValues): BoardPayload {
  return { title: values.title.trim() }
}

export function validateBoardForm(values: BoardFormValues): Record<string, string> {
  return fieldError(
    'title',
    validateRequiredText(values.title, {
      maxLength: BOARD_TITLE_MAX_LENGTH,
      requiredMessage: 'Введите название доски',
      maxLengthMessage: `Название не должно быть длиннее ${BOARD_TITLE_MAX_LENGTH} символов`,
    }),
  )
}
