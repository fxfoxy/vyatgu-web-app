<?php declare(strict_types=1);

namespace App\Library\Api\Exceptions;

use Exception;

class ApiException extends Exception {
    public bool $exposeMessage = false;
}
