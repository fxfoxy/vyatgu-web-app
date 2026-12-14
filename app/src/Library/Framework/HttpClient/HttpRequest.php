<?php declare(strict_types=1);

namespace App\Library\Framework\HttpClient;

class HttpRequest {
    public string $url;

    public string $resolvedUrl;

    public string $method;

    /** @var mixed[]|string|null */
    public $postData;

    /** @var string[] List of strings like "Header: Value" */
    public array $headers = [];

    /** @var string[] */
    public array $cookies = [];

    /** @var mixed[] */
    public array $curlOptions = [];

    public ?string $basicAuthUser = null;

    public ?string $basicAuthPassword = null;

    public bool $isSslVerificationEnabled = true;

    public bool $isFollowLocationEnabled = true;

    public bool $shouldCompressRequestBody = false;

    public bool $isBadResponseAllowed = false;

    /** Retrying requests on network errors, 0 = do not retry */
    public int $networkErrorRetryAttempts = 0;

    public int $networkErrorRetryDelayMilliseconds = 0;

    /** @var callable|null function (HttpException) */
    public $networkErrorRetryCallback;

    public bool $shouldRetryOn5xxHttpStatusCodes = false;

    public function getUrlSummaryForLogs(): string {
        $parts = parse_url($this->resolvedUrl);

        $summary = $parts['host'] ?? '';
        if (!empty($parts['port'])) {
            $summary .= ':' . $parts['port'];
        }

        return $summary;
    }
}
