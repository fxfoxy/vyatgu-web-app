<?php declare(strict_types=1);

namespace App\Library\Framework\HttpClient;

use Exception;
use Throwable;

class HttpException extends Exception {
    public function __construct(
        string $message,
        int $code,
        ?Throwable $previous,
        protected HttpResponse $response,
    ) {
        parent::__construct($message, $code, $previous);
    }

    public function getResponse(): HttpResponse {
        return $this->response;
    }

    public function setResponse(HttpResponse $response): static {
        $this->response = $response;
        return $this;
    }

    public function getRequest(): HttpRequest {
        return $this->response->getRequest();
    }
}
