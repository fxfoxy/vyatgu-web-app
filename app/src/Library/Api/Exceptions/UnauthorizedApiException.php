<?php declare(strict_types=1);

namespace App\Library\Api\Exceptions;

class UnauthorizedApiException extends ApiException {
    public bool $exposeMessage = true;
}
