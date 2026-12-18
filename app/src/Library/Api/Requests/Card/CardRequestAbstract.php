<?php declare(strict_types=1);

namespace App\Library\Api\Requests\Card;

use App\Library\Api\Exceptions\NotFoundApiException;
use App\Library\Api\Requests\RequestAbstract;
use App\Library\Database\BoardColumn;
use App\Library\Database\Card;

abstract class CardRequestAbstract extends RequestAbstract {
    protected function requireBoardColumnExists(int $boardId, int $boardColumnId): void {
        $isColumnExists = BoardColumn::where([
            'column_id' => $boardColumnId,
            'board_id'  => $boardId,
        ])->exists();

        if (!$isColumnExists) {
            throw new NotFoundApiException('Board column not found');
        }
    }

    protected function requireAvailableCardSortPosition(int $boardColumnId, int $sortIndex): void {
        $isPositionUnavailable = Card::where([
            'column_id'  => $boardColumnId,
            'sort_index' => $sortIndex,
        ])->exists();

        if ($isPositionUnavailable) {
            throw new NotFoundApiException('Card position is not available');
        }
    }

    protected function requireCard(int $cardId, int $boardId): Card {
        // BoardColumnId не фиксируем, т.к. при редактировании мы можем менять колонку.
        $card = Card::where([
            'card_id'    => $cardId,
            'board_id'   => $boardId,
        ])->first();

        if (!$card) {
            throw new NotFoundApiException('Card not found');
        }

        return $card;
    }
}
