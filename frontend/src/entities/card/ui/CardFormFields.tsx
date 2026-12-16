import { ColorSwitchPicker, Input, TextArea } from '@/shared/ui'

import {
  CARD_CONTENT_MAX_LENGTH,
  CARD_TITLE_MAX_LENGTH,
  type CardFormValues,
} from '../model/validation'

type CardFormFieldsProps = {
  values: CardFormValues
  errors: Record<string, string>
  onTitleChange: (value: string) => void
  onContentChange: (value: string) => void
  onColorChange: (value: string | null) => void
}

/**
 * Поля карточки — общая часть форм создания и редактирования.
 * Живёт в entity: здесь то, как карточка выглядит, а не то, как её создают.
 */
export function CardFormFields({
  values,
  errors,
  onTitleChange,
  onContentChange,
  onColorChange,
}: CardFormFieldsProps) {
  return (
    <>
      <Input
        name="title"
        label="Название"
        value={values.title}
        onChange={(_, value) => onTitleChange(value)}
        error={errors.title}
        placeholder="Например, Написать отчёт"
        maxLength={CARD_TITLE_MAX_LENGTH}
        autoFocus
      />

      <TextArea
        name="content"
        label="Описание"
        value={values.content}
        onChange={(_, value) => onContentChange(value)}
        error={errors.content}
        placeholder="Дополнительные детали (необязательно)"
        rows={5}
        maxLength={CARD_CONTENT_MAX_LENGTH}
      />

      <ColorSwitchPicker value={values.color} onChange={onColorChange} error={errors.color} />
    </>
  )
}
