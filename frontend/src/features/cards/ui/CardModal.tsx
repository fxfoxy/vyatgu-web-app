import { useBoardForm } from '../../../shared/lib/form'
import type { BoardColumn, Card } from '../../../shared/types'
import { fieldError, validateRequiredText } from '../../../shared/lib/validation'
import { Alert, Button, ColorSwitchPicker, Input, Modal, TextArea } from '../../../shared/ui'

const CARD_TITLE_RULES = {
  maxLength: 255,
  requiredMessage: 'Введите название карточки',
  maxLengthMessage: 'Название не должно быть длиннее 255 символов',
}

const CARD_CONTENT_MAX_LENGTH = 32767

/** Действия над карточками из useBoardCards (живут на странице). */
type CardFormActions = {
  createCardInColumn: (
    columnId: number,
    input: { title: string; content: string | null; color: string | null },
  ) => Promise<Card>
  updateCard: (
    cardId: number,
    input: { title?: string; content?: string | null; color?: string | null },
  ) => Promise<Card>
}

type CardModalProps = CardFormActions & {
  isOpen: boolean
  /** Для создания: колонка, куда попадает карточка. */
  column: BoardColumn | null
  /** Для редактирования: карточка (взаимоисключаемо с column). */
  card: Card | null
  onClose: () => void
  onCreated: (card: Card) => void
  onUpdated: (card: Card) => void
}

export function CardModal({
  isOpen,
  column,
  card,
  onClose,
  onCreated,
  onUpdated,
  createCardInColumn,
  updateCard,
}: CardModalProps) {
  return (
    <Modal isOpen={isOpen} title={card ? 'Изменить карточку' : 'Новая карточка'} onClose={onClose}>
      {/* Форма монтируется только при открытии — так её состояние сбрасывается */}
      {isOpen && (column !== null || card !== null) && (
        <CardModalForm
          card={card}
          column={column}
          onCreated={onCreated}
          onUpdated={onUpdated}
          onCancel={onClose}
          createCardInColumn={createCardInColumn}
          updateCard={updateCard}
        />
      )}
    </Modal>
  )
}

type CardFormValues = {
  title: string
  content: string
  color: string | null
}

type CardModalFormProps = {
  card: Card | null
  column: BoardColumn | null
  onCreated: (card: Card) => void
  onUpdated: (card: Card) => void
  onCancel: () => void
  createCardInColumn: CardFormActions['createCardInColumn']
  updateCard: CardFormActions['updateCard']
}

function CardModalForm({
  card,
  column,
  onCreated,
  onUpdated,
  onCancel,
  createCardInColumn,
  updateCard,
}: CardModalFormProps) {
  const { values, errors, formError, isSubmitting, setValue, submit } =
    useBoardForm<CardFormValues>({
      initialValues: {
        title: card?.title ?? '',
        content: card?.content ?? '',
        color: card?.color ?? null,
      },
      validate: (values) => {
        const formErrors = fieldError('title', validateRequiredText(values.title, CARD_TITLE_RULES))
        if ([...values.content].length > CARD_CONTENT_MAX_LENGTH) {
          formErrors.content = `Описание не должно быть длиннее ${CARD_CONTENT_MAX_LENGTH} символов`
        }
        return formErrors
      },
      onSubmit: async (values) => {
        const payload = {
          title: values.title.trim(),
          // Пустое описание отправляем честным null — бэкенд очистит поле
          content: values.content.trim() === '' ? null : values.content.trim(),
          color: values.color,
        }

        if (card) {
          onUpdated(await updateCard(card.card_id, payload))
        } else if (column) {
          onCreated(await createCardInColumn(column.column_id, payload))
        }
      },
    })

  return (
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <Alert message={formError} />

      <Input
        name="title"
        label="Название"
        value={values.title}
        onChange={(name, value) => setValue(name as 'title', value)}
        error={errors.title}
        placeholder="Например, Написать отчёт"
        maxLength={255}
        autoFocus
      />

      <TextArea
        name="content"
        label="Описание"
        value={values.content}
        onChange={(name, value) => setValue(name as 'content', value)}
        error={errors.content}
        placeholder="Дополнительные детали (необязательно)"
        rows={5}
      />

      <ColorSwitchPicker
        value={values.color}
        onChange={(value) => setValue('color', value)}
        error={errors.color}
      />

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Отмена
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {card ? 'Сохранить' : 'Создать'}
        </Button>
      </div>
    </form>
  )
}
