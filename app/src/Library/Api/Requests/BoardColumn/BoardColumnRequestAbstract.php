<?php declare(strict_types=1);

namespace App\Library\Api\Requests\BoardColumn;

use App\Library\Api\Exceptions\RequestApiException;
use App\Library\Api\Requests\RequestAbstract;
use App\Library\Database\BoardColumn;

abstract class BoardColumnRequestAbstract extends RequestAbstract {
    protected function requireFreeOrdinalPosition(int $boardId, int $newOrdinalPosition): void {
        $columnsCount = BoardColumn::where([
            'board_id'         => $boardId,
            'ordinal_position' => $newOrdinalPosition,
        ])->count();
        if ($columnsCount) {
            throw new RequestApiException("Column ordinal position {$newOrdinalPosition} is already taken");
        }
    }
}
