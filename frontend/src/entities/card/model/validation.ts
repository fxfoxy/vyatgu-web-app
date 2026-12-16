import { fieldError, validateRequiredText } from '@/shared/lib/validation'

export const CARD_TITLE_MAX_LENGTH = 255
/** Совпадает с ограничением StringParameter на бэкенде (10240). */
export const CARD_CONTENT_MAX_LENGTH = 10240

/** Значения формы карточки: поля — строками, color — из палитры. */
export type CardFormValues = {
  title: string
  content: string
  color: string | null
}

/** Поля карточки в том виде, в каком их ждёт API. */
export type CardPayload = {
  title: string
  content: string | null
  color: string | null
}

/** Пустое описание отправляем честным null — бэкенд очистит поле. */
export function toCardPayload(values: CardFormValues): CardPayload {
  return {
    title: values.title.trim(),
    content: values.content.trim() === '' ? null : values.content.trim(),
    color: values.color,
  }
}

export function validateCardForm(values: CardFormValues): Record<string, string> {
  const errors = fieldError(
    'title',
    validateRequiredText(values.title, {
      maxLength: CARD_TITLE_MAX_LENGTH,
      requiredMessage: 'Введите название карточки',
      maxLengthMessage: `Название не должно быть длиннее ${CARD_TITLE_MAX_LENGTH} символов`,
    }),
  )

  if ([...values.content].length > CARD_CONTENT_MAX_LENGTH) {
    errors.content = `Описание не должно быть длиннее ${CARD_CONTENT_MAX_LENGTH} символов`
  }

  return errors
}
