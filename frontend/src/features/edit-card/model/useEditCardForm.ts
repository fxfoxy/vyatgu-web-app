import {
  toCardPayload,
  validateCardForm,
  type Card,
  type CardFormValues,
  type CardPayload,
} from '@/entities/card'
import { useBoardForm } from '@/shared/lib/form'

type UpdateCardAction = (cardId: number, input: CardPayload) => Promise<Card>

/**
 * Форма редактирования карточки: значения из карточки → optimistic update.
 */
export function useEditCardForm(
  card: Card,
  updateCard: UpdateCardAction,
  onUpdated: (card: Card) => void,
) {
  return useBoardForm<CardFormValues>({
    initialValues: {
      title: card.title,
      content: card.content ?? '',
      color: card.color,
    },
    validate: validateCardForm,
    onSubmit: async (values) => {
      onUpdated(await updateCard(card.card_id, toCardPayload(values)))
    },
  })
}
