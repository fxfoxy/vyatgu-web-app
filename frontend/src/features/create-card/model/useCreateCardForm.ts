import {
  toCardPayload,
  validateCardForm,
  type Card,
  type CardFormValues,
  type CardPayload,
} from '@/entities/card'
import { useBoardForm } from '@/shared/lib/form'

type CreateCardAction = (columnId: number, input: CardPayload) => Promise<Card>

/**
 * Форма создания карточки: пустые поля → оптимистичное создание в колонке.
 * Само действие приходит из useBoardCards (entity), фича отвечает за сценарий.
 */
export function useCreateCardForm(
  columnId: number,
  createCardInColumn: CreateCardAction,
  onCreated: (card: Card) => void,
) {
  return useBoardForm<CardFormValues>({
    initialValues: { title: '', content: '', color: null },
    validate: validateCardForm,
    onSubmit: async (values) => {
      onCreated(await createCardInColumn(columnId, toCardPayload(values)))
    },
  })
}
