import { fieldError, validateRequiredText } from '@/shared/lib/validation'

export const COLUMN_TITLE_MAX_LENGTH = 255

/** Значения формы колонки. */
export type ColumnFormValues = {
  title: string
  color: string | null
}

/** Поля колонки в том виде, в каком их ждёт API. */
export type ColumnPayload = {
  title: string
  color: string | null
}

export function toColumnPayload(values: ColumnFormValues): ColumnPayload {
  return {
    title: values.title.trim(),
    color: values.color,
  }
}

export function validateColumnForm(values: ColumnFormValues): Record<string, string> {
  return fieldError(
    'title',
    validateRequiredText(values.title, {
      maxLength: COLUMN_TITLE_MAX_LENGTH,
      requiredMessage: 'Введите название колонки',
      maxLengthMessage: `Название не должно быть длиннее ${COLUMN_TITLE_MAX_LENGTH} символов`,
    }),
  )
}
