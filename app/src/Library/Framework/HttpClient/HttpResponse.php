<?php declare(strict_types=1);

namespace App\Library\Framework\HttpClient;

use JsonException;

class HttpResponse {
    /**
     * @param string[] $headers
     */
    public function __construct(
        public int $status,
        public string $body,
        public array $headers,
        protected HttpRequest $request,
        protected float $responseTimeSeconds = 0.0,
    ) {
    }

    public function getRequest(): HttpRequest {
        return $this->request;
    }

    /**
     * @return mixed Any JSON-legal structure here
     */
    public function getJson() {
        try {
            $json = json_decode($this->body, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            $json = null;
        }
        if ($json === null) {
            throw new HttpException("Invalid JSON received from {$this->getUrlSummaryForLogs()}\n{$this->body}", 0, null, $this);
        }
        return $json;
    }

    public function getHeaderValue(string $headerName): ?string {
        foreach ($this->headers as $header) {
            $parts = explode(':', $header, 2);
            if (count($parts) > 1 && strtolower(trim($parts[0])) == strtolower($headerName)) {
                return trim($parts[1]);
            }
        }
        return null;
    }

    protected function getUrlSummaryForLogs(): string {
        $parts = parse_url($this->request->resolvedUrl);

        $summary = $parts['host'] ?? '';
        if (!empty($parts['port'])) {
            $summary .= ':' . $parts['port'];
        }

        return $summary;
    }

    public function isJson(): bool {
        try {
            return json_decode($this->body, true, 512, JSON_THROW_ON_ERROR) !== null;
        } catch (JsonException $ignored) {
            return false;
        }
    }

    public function isSuccess(): bool {
        return $this->status >= 200 && $this->status < 400;
    }

    public function isSuccessOK(): bool {
        return ($this->status === 200);
    }

    public function getCookieValue(string $name): ?string {
        foreach (array_reverse($this->headers) as $header) {
            if (str_starts_with($header, 'HTTP')) {
                return null;
            }
            if (preg_match('{^Set-Cookie:\s*' . preg_quote($name) . '\s*=([^;]+);}i', $header, $match)) {
                return urldecode($match[1]);
            }
        }
        return null;
    }

    public function getResponseTimeMilliseconds(): int {
        return (int) round($this->responseTimeSeconds * 1000);
    }
}
