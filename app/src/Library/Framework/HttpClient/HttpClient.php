<?php declare(strict_types=1);

namespace App\Library\Framework\HttpClient;

use App\Library\Framework\Utils;
use CURLFile;
use CurlHandle;
use LogicException;

class HttpClient {
    public const string METHOD_GET    = 'GET';
    public const string METHOD_HEAD   = 'HEAD';
    public const string METHOD_POST   = 'POST';
    public const string METHOD_PUT    = 'PUT';
    public const string METHOD_DELETE = 'DELETE';
    public const string METHOD_PATCH  = 'PATCH';

    public const int UNKNOWN_HTTP_STATUS = 1024;

    protected ?HttpRequest $lastRequest = null;

    protected ?HttpResponse $lastResponse = null;

    protected bool $isLastRequestSentAtLeastOnce = false;

    protected ?string $baseUrl = null;

    protected ?string $proxy        = null;
    protected ?string $proxyUserPwd = null;

    protected ?string $cookieFile = null;

    protected bool $isResponseOutputEnabled = false;

    protected int $connectionTimeoutMilliseconds = 2000;

    protected int $overallTimeoutMilliseconds = 25000;

    /** Closing cURL session (and underlying tcp connection) after every sent request. */
    protected bool $shouldCloseCurlSessionAfterRequest = true;

    public function get(string $url): string {
        return $this
            ->buildRequest('GET', $url)
            ->send()
            ->body;
    }

    /**
     * @param mixed[]|string $data Array will be form-urlencoded
     */
    public function post(string $url, $data): string {
        return $this
            ->buildRequest('POST', $url, $data)
            ->send()
            ->body;
    }

    /**
     * By default we close cURL session after every request,
     * to save memory, but in some cases you may not want that to save time on TCP connections.
     */
    public function doNotCloseCurlSession(): static {
        $this->shouldCloseCurlSessionAfterRequest = false;
        return $this;
    }

    /**
     * Base URL for all requests
     */
    public function baseUrl(string $baseUrl): static {
        $this->baseUrl = $baseUrl;

        if ($this->hasUnsentRequest() && !empty($this->lastRequest->url)) {
            $this->lastRequest->resolvedUrl = $this->resolveUrl($this->lastRequest->url);
        }

        return $this;
    }

    /**
     * @param string      $proxy        Пример 'proxy.example.com:3128'
     * @param string|null $proxyUserPwd Пример 'user123:pass123'
     */
    public function useProxy(string $proxy, ?string $proxyUserPwd): static {
        $this->proxy = $proxy;
        if ($proxyUserPwd) {
            $this->proxyUserPwd = $proxyUserPwd;
        }
        return $this;
    }

    /**
     * Saving cookies for all requests into a file
     */
    public function storeCookies(string $cookieFile): static {
        $this->cookieFile = $cookieFile;
        return $this;
    }

    /**
     * @param mixed $cookieValue Any value legal for cookies
     */
    public function setCookie(string $cookieName, $cookieValue): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->cookies[$cookieName] = $cookieValue;
        return $this;
    }

    /**
     * Connection timeout for each request
     */
    public function connectionTimeoutMilliseconds(int $milliseconds): static {
        $this->connectionTimeoutMilliseconds = $milliseconds;
        return $this;
    }

    /**
     * Overall timeout for each request
     */
    public function timeoutMilliseconds(int $milliseconds): static {
        $this->overallTimeoutMilliseconds = $milliseconds;
        return $this;
    }

    /**
     * Retrying requests on network errors
     *
     * Warning! HttpClient cannot verify that you use retries correctly!
     * If you enable retries e.g. for POST requests, make sure that extra requests
     * do not break your business logic.
     *
     * Bad http response codes do not classify as errors here.
     * Retries will be made for network errors, e.g. "Resolving timed out" or "Operation timed out".
     *
     * @param int           $retriesCount retriesCount 1 = maximum 2 requests will be sent
     * @param callable|null $beforeRetry  function (HttpException $exception)
     */
    public function retryOnNetworkErrors(
        int $retriesCount,
        int $delayMilliseconds = 50,
        ?callable $beforeRetry = null,
        bool $shouldRetryOn5xxHttpStatusCodes = false,
    ): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->networkErrorRetryAttempts          = $retriesCount;
        $this->lastRequest->networkErrorRetryDelayMilliseconds = $delayMilliseconds;
        $this->lastRequest->networkErrorRetryCallback          = $beforeRetry;
        $this->lastRequest->shouldRetryOn5xxHttpStatusCodes    = $shouldRetryOn5xxHttpStatusCodes;
        return $this;
    }

    /**
     * Starting to build a new request
     * @param string              $method   HTTP method ('GET', 'POST', ...)
     * @param mixed[]|string|null $postData Array will be form-urlencoded
     */
    public function buildRequest(string $method, string $url, $postData = null): static {
        $this->lastRequest  = $this->createNewRequestObject();
        $this->lastResponse = null;

        $this->isLastRequestSentAtLeastOnce = false;

        $this->setHttpMethod($method);
        $this->setUrl($url);
        $this->setPostData($postData);

        return $this;
    }

    public function getUnsentRequest(): ?HttpRequest {
        return $this->hasUnsentRequest() ? $this->lastRequest : null;
    }

    public function hasUnsentRequest(): bool {
        // If send() threw an exception, lastResponse can be empty,
        // but we've tried to send the request, so it is not "unsent" anymore.
        return $this->lastRequest && !$this->isLastRequestSentAtLeastOnce;
    }

    protected function ensureBuildRequestInProgress(): void {
        if (!$this->lastRequest) {
            throw new LogicException('No request found to configure, call buildRequest() first');
        }
    }

    protected function createNewRequestObject(): HttpRequest {
        return new HttpRequest();
    }

    public function setHttpMethod(string $method): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->method = $method;
        return $this;
    }

    public function setHttpMethodGet(): static {
        return $this->setHttpMethod(static::METHOD_GET);
    }

    public function setHttpMethodPost(): static {
        return $this->setHttpMethod(static::METHOD_POST);
    }

    public function setUrl(string $url): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->url         = $url;
        $this->lastRequest->resolvedUrl = $this->resolveUrl($url);
        return $this;
    }

    /**
     * Reset GET params for current request
     * @param mixed[] $data
     */
    public function setQueryParams(array $data): static {
        $this->ensureBuildRequestInProgress();

        $urlParts = explode('?', $this->lastRequest->url, 2);
        $baseUrl  = $urlParts[0];

        $url = $baseUrl;
        if ($data) {
            $url .= '?' . http_build_query($data);
        }

        $this->setUrl($url);

        return $this;
    }

    /**
     * Add GET params for current request
     * @param mixed[] $data
     */
    public function addQueryParams(array $data): static {
        $this->ensureBuildRequestInProgress();

        if (!empty($data)) {
            if (str_contains($this->lastRequest->url, '?')) {
                $url = $this->lastRequest->url . '&' . http_build_query($data);
            } else {
                $url = $this->lastRequest->url . '?' . http_build_query($data);
            }

            $this->setUrl($url);
        }

        return $this;
    }

    /**
     * POST data for current request
     * @param mixed[]|string $data A raw string or an array to be form-urlencoded
     */
    public function setPostData($data): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->postData = $data;
        return $this;
    }

    /**
     * Compresses the body of the request and sends 'Content-Encoding: gzip'.
     * This is about compression of the REQUEST body (POST), not the response from the server.
     *
     * This compression is most likely unsafe to use for requests to external servers,
     * but is useful to POST large amounts of data between Dostavista services.
     */
    public function compressRequestBody(bool $isEnabled = true): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->shouldCompressRequestBody = $isEnabled;
        return $this;
    }

    public function allowBadResponse(bool $isAllowed = true): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->isBadResponseAllowed = $isAllowed;
        return $this;
    }

    /**
     * Header for current request
     */
    public function header(string $name, ?string $value): static {
        $this->ensureBuildRequestInProgress();

        if ($value !== null) {
            $this->lastRequest->headers[] = $name . ': ' . $value;
        }
        return $this;
    }

    public function getHeader(string $name): ?string {
        $this->ensureBuildRequestInProgress();

        foreach ($this->lastRequest->headers as $header) {
            if (str_starts_with($header, "{$name}: ")) {
                return trim(explode(': ', $header)[1]);
            }
        }

        return null;
    }

    public function removeHeaders(string $name): static {
        $this->ensureBuildRequestInProgress();

        // There may be multiple headers with same name
        foreach ($this->lastRequest->headers as $i => $header) {
            if (mb_strpos($header, "{$name}: ") === 0) {
                unset($this->lastRequest->headers[$i]);
            }
        }
        return $this;
    }

    public function setUserAgent(string $userAgent): static {
        $this->removeHeaders('User-Agent');
        $this->header('User-Agent', $userAgent);
        return $this;
    }

    public function setAjaxRequest(): static {
        $this->removeHeaders('X-Requested-With');
        $this->header('X-Requested-With', 'XMLHttpRequest');
        return $this;
    }

    public function outputResponseDirectly(bool $isEnabled = true): static {
        $this->isResponseOutputEnabled = $isEnabled;
        return $this;
    }

    public function followLocation(bool $isEnabled = true): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->isFollowLocationEnabled = $isEnabled;
        return $this;
    }

    /**
     * Disabling SSL verification for current request
     */
    public function disableSslVerification(): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->isSslVerificationEnabled = false;
        return $this;
    }

    public function basicAuth(string $user, string $password): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->basicAuthUser     = $user;
        $this->lastRequest->basicAuthPassword = $password;
        return $this;
    }

    /**
     * CURL option for current request
     *
     * @param mixed $value Any CURL option value
     */
    public function curlOption(int $option, $value): static {
        $this->ensureBuildRequestInProgress();

        $this->lastRequest->curlOptions[] = [$option, $value];
        return $this;
    }

    public function send(): HttpResponse {
        if ($this->lastResponse === null) {
            $this->isLastRequestSentAtLeastOnce = true;

            $this->lastResponse = $this->makeRequest();
            $this->responseReceived();
        }
        return $this->lastResponse;
    }

    protected function resolveUrl(string $url): string {
        // Absolute url
        if (preg_match('#^[a-z]+://#', $url)) {
            return $url;
        }
        // Relative url
        return $this->baseUrl . '/' . ltrim($url, '/');
    }

    protected ?CurlHandle $curl = null;

    protected function initCurl(): void {
        if ($this->curl === null) {
            $this->curl = curl_init() ?: null;
        }
    }

    protected function closeCurl(): void {
        $this->curl = null;
    }

    private function isRequestBodyShouldBeConvertedToJson(): bool {
        if (!in_array($this->lastRequest->method, [static::METHOD_POST, static::METHOD_PUT], true)) {
            return false;
        }

        $contentType   = $this->getHeader('Content-Type');
        $contentTypeId = $contentType ? strtolower(trim(explode(';', $contentType, 2)[0])) : null;
        if (!$contentTypeId) {
            return false;
        }

        return $contentTypeId === 'application/json';
    }

    protected function makeRequest(): HttpResponse {
        $this->initCurl();

        $responseHeaders = [];

        $options = [
            CURLOPT_URL               => $this->lastRequest->resolvedUrl,
            CURLOPT_CUSTOMREQUEST     => $this->lastRequest->method,
            CURLOPT_RETURNTRANSFER    => !$this->isResponseOutputEnabled,
            CURLOPT_FOLLOWLOCATION    => $this->lastRequest->isFollowLocationEnabled,
            CURLOPT_ENCODING          => 'gzip',
            CURLOPT_CONNECTTIMEOUT_MS => $this->connectionTimeoutMilliseconds,
            CURLOPT_TIMEOUT_MS        => $this->overallTimeoutMilliseconds,
            CURLOPT_HEADERFUNCTION    => function ($resource, $header) use (&$responseHeaders) {
                if ($header !== "\r\n") {
                    $responseHeaders[] = rtrim($header, "\r\n");
                }
                return strlen($header);
            },
        ];

        if ($this->proxy) {
            $options[CURLOPT_PROXY] = $this->proxy;
            if ($this->proxyUserPwd) {
                $options[CURLOPT_PROXYUSERPWD] = $this->proxyUserPwd;
            }
        }

        if ($this->cookieFile) {
            $options[CURLOPT_COOKIEFILE] = $this->cookieFile;
            $options[CURLOPT_COOKIEJAR]  = $this->cookieFile;
        } else {
            // Storing cookies into curl handle.
            // If the name is an empty string, no cookies are loaded, but cookie handling is still enabled.
            // Reusing curl session correctly receives/sends cookies.
            /** @see HttpClient::doNotCloseCurlSession() */
            $options[CURLOPT_COOKIEFILE] = '';
        }

        $headersToSend = $this->lastRequest->headers;

        if ($this->lastRequest->postData !== null) {
            if ($this->isRequestBodyShouldBeConvertedToJson()) {
                $this->lastRequest->postData = Utils::encode($this->lastRequest->postData);
            }

            $data = $this->lastRequest->postData;

            $isMultipart = false;
            if (is_array($data)) {
                // To prevent bug https://bugs.php.net/bug.php?id=67477
                // we convert the array to a flat structure
                $data = static::multiarrayToArray($data);

                // Some APIs do not work properly if there's an array in CURLOPT_POSTFIELDS.
                // If there are no CURLFile objects, we convert arrays to strings here.
                foreach ($data as $value) {
                    if ($value instanceof CURLFile) {
                        $isMultipart = true;
                        break;
                    }
                }
                if (!$isMultipart) {
                    $data = http_build_query($data);
                }
            }

            if ($this->lastRequest->shouldCompressRequestBody) {
                if ($isMultipart) {
                    throw new LogicException('HttpClient: cannot use compressRequestBody() for multipart requests');
                }

                $data = gzencode($data);

                $headersToSend[] = 'Content-Encoding: gzip';
            }

            $options[CURLOPT_POST]       = true;
            $options[CURLOPT_POSTFIELDS] = $data;
        }

        if (!empty($headersToSend)) {
            $options[CURLOPT_HTTPHEADER] = $headersToSend;
        }

        curl_setopt_array($this->curl, $options);

        foreach ($this->lastRequest->cookies as $cookieName => $cookieValue) {
            curl_setopt($this->curl, CURLOPT_COOKIE, urlencode($cookieName) . '=' . urlencode($cookieValue));
        }

        if ($this->lastRequest->basicAuthUser !== null) {
            $user     = $this->lastRequest->basicAuthUser;
            $password = $this->lastRequest->basicAuthPassword ?? '';

            curl_setopt($this->curl, CURLOPT_HTTPAUTH, CURLAUTH_BASIC);
            curl_setopt($this->curl, CURLOPT_USERPWD, $user . ':' . $password);
        }

        if (!$this->lastRequest->isSslVerificationEnabled) {
            curl_setopt($this->curl, CURLOPT_SSL_VERIFYHOST, false);
            curl_setopt($this->curl, CURLOPT_SSL_VERIFYPEER, false);
        }

        foreach ($this->lastRequest->curlOptions as $row) {
            [$option, $value] = $row;
            curl_setopt($this->curl, $option, $value);
        }

        // @see http://www.php.net/manual/en/function.curl-setopt.php
        if ($this->lastRequest->method == static::METHOD_HEAD) {
            curl_setopt($this->curl, CURLOPT_NOBODY, true);
        }

        $retriableCurlErrors = [
            CURLE_OPERATION_TIMEOUTED,
            CURLE_COULDNT_RESOLVE_PROXY,
            CURLE_COULDNT_RESOLVE_HOST,
            CURLE_COULDNT_CONNECT,
            CURLE_SEND_ERROR,
            CURLE_RECV_ERROR,
        ];

        $attemptsLeft = $this->lastRequest->networkErrorRetryAttempts + 1;
        do {
            $body      = curl_exec($this->curl);
            $errorCode = curl_errno($this->curl);

            $httpResponseCode = (int) curl_getinfo($this->curl)['http_code'];

            $response = new HttpResponse(
                $httpResponseCode,
                (string) $body,
                $responseHeaders,
                $this->lastRequest,
                (float) curl_getinfo($this->curl, CURLINFO_TOTAL_TIME),
            );

            $attemptsLeft--;

            $hasNetworkError   = in_array($errorCode, $retriableCurlErrors);
            $has5xxServerError = $httpResponseCode >= 500 && $httpResponseCode < 600;

            $shouldRetry = $attemptsLeft > 0 && ($hasNetworkError || ($this->lastRequest->shouldRetryOn5xxHttpStatusCodes && $has5xxServerError));
            if ($shouldRetry) {
                if ($this->lastRequest->networkErrorRetryCallback) {
                    $exception = new HttpException(
                        static::getCurlErrorDescription($this->curl, $errorCode, $this->lastRequest->resolvedUrl),
                        $errorCode,
                        null,
                        $response,
                    );

                    call_user_func($this->lastRequest->networkErrorRetryCallback, $exception);
                }

                $responseHeaders = [];

                if ($this->lastRequest->networkErrorRetryDelayMilliseconds > 0) {
                    usleep($this->lastRequest->networkErrorRetryDelayMilliseconds * 1000);
                }
            }
        } while ($shouldRetry);

        if ($errorCode) {
            $errorMessage = static::getCurlErrorDescription($this->curl, $errorCode, $this->lastRequest->resolvedUrl);

            if (in_array($errorCode, $retriableCurlErrors)) {
                throw new HttpNetworkException($errorMessage, $errorCode, null, $response);
            }

            throw new HttpException($errorMessage, $errorCode, null, $response);
        }

        if ($this->shouldCloseCurlSessionAfterRequest) {
            $this->closeCurl();
        }

        return $response;
    }

    public static function getCurlErrorDescription(CurlHandle $curl, int $errorCode, string $urlSummaryForLogs): string {
        $suffix = empty($urlSummaryForLogs) ? '' : " from {$urlSummaryForLogs}";

        if (!$errorCode) {
            return "Unknown error{$suffix}";
        }

        $curlError = curl_error($curl) ?: static::getCurlErrorConstantName($errorCode);
        return $curlError . $suffix;
    }

    public static function getCurlErrorConstantName(int $errorCode): string {
        foreach (get_defined_constants(true)['curl'] as $name => $value) {
            if ($value == $errorCode && str_starts_with($name, 'CURLE_')) {
                return $name;
            }
        }
        return "CURL error {$errorCode}";
    }

    public function close(): void {
        $this->closeCurl();
    }

    public function __destruct() {
        $this->close();
    }

    protected function responseReceived(): void {
        if (!$this->lastRequest->isBadResponseAllowed) {
            $this->ensureGoodResponse();
        }
    }

    public function ensureGoodResponse(): void {
        if (!$this->lastResponse->isSuccess()) {
            throw new HttpException(
                "Bad response (status {$this->lastResponse->status}) from {$this->lastRequest->resolvedUrl}",
                0,
                null,
                $this->lastResponse,
            );
        }
    }

    public function getLastRequestedUrl(): string {
        return $this->lastRequest->resolvedUrl ?? '';
    }

    /**
     * Converts nested arrays to a flat structure.
     *
     * @param mixed[] $data
     * @return mixed[]
     */
    protected static function multiarrayToArray(array $data): array {
        foreach ($data as $key => $value) {
            if (is_array($value)) {
                foreach ($value as $k => $v) {
                    if (is_array($v)) {
                        $data = array_merge($data, static::multiarrayToArray(["{$key}[{$k}]" => $v]));
                    } else {
                        $data["{$key}[{$k}]"] = $v;
                    }
                }
                unset($data[$key]);
            }
        }

        return $data;
    }
}

