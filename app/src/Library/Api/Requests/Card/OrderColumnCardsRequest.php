<?php declare(strict_types=1);

namespace App\Library\Api\Requests\Card;

use App\Library\Api\Exceptions\RequestApiException;
use App\Library\Api\Parameters\ArrayParameter;
use App\Library\Api\Parameters\IdParameter;
use App\Library\Database\Card;
use App\Library\Database\Database;
use Illuminate\Database\Eloquent\Collection;

class OrderColumnCardsRequest extends CardRequestAbstract {
    /** @var Card[] */
    public private(set) Collection $cards;

    public function validate(): void {
        $this->requireAuthUser();
        $this->requireBoardExistsAndOwnedByUser($this->validatedData['board_id']);
        $this->requireBoardColumnExists($this->validatedData['board_id'], $this->validatedData['column_id']);

        $sortIndexes = array_values($this->validatedData['cards_order']);
        if (count($sortIndexes) !== count(array_unique($sortIndexes))) {
            throw new RequestApiException('Sort indexes must be unique');
        }

        $this->cards = Card::where([
                'board_id'  => $this->validatedData['board_id'],
                'column_id' => $this->validatedData['column_id'],
            ])
            ->whereIn('card_id', array_keys($this->validatedData['cards_order']))
            ->orderBy('sort_index')
            ->get();
        if (count($this->cards) !== count($this->validatedData['cards_order'])) {
            throw new RequestApiException('Some cards is not found');
        }
    }

    public function execute(): void {
        Database::getInstance()::transaction(function () {
            foreach ($this->cards as $card) {
                $card->sort_index = $this->validatedData['cards_order'][$card->card_id];
                $card->save();
            }
        });

        $this->cards = $this->cards->sortBy('sort_index')->values();
    }

    protected function getParameters(): array {
        return [
            'board_id'    => new IdParameter(),
            'column_id'   => new IdParameter()->setRequired(false),
            'cards_order' => new ArrayParameter(
                new IdParameter(),
                new IdParameter()->setMinValue(0)->setMaxValue(255),
            ),
        ];
    }
}
