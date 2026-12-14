<?php declare(strict_types=1);

namespace App\Library\Weather;

use App\Library\Config\ConfigException;
use App\Library\Framework\HttpClient\HttpClient;
use App\Library\Framework\HttpClient\HttpException;
use App\Library\Framework\HttpClient\HttpResponse;
use App\Library\Framework\Utils;
use App\Library\Super;
use Monolog\Level;
use Monolog\Logger;
use Throwable;

final class YandexPogodaApiClient {
    private const string API_URL = 'https://api.weather.yandex.ru/v2/forecast';

    private const array PARAMS  = [
        'lang'  => 'ru_RU',
        'limit' => 1,
        'hours' => false,
        'extra' => false,
    ];

    private const string AUTH_HTTP_HEADER = 'X-Yandex-Weather-Key';

    /** @var int 1 попытка + 2 перепопытки, всего 3 раза пробуем */
    private const int REQUEST_RETRY_COUNT = 2;

    private static ?self $instance = null;

    private function __construct(
        private string $apiToken,
        private float $latitude,
        private float $longitude,
    ) {
    }

    public static function getInstance(): static {
        if (!self::$instance) {
            $config = Super::config();

            if (!$config->pogoda_api_token) {
                throw new ConfigException('Yandex Pogoda API Token is not set');
            }
            if (!$config->latitude || !$config->longitude) {
                throw new ConfigException('Place coordinates for weather forecast is not set');
            }

            self::$instance = new self($config->pogoda_api_token, $config->latitude, $config->longitude);
        }

        return self::$instance;
    }

    public function getWeatherForecast(): YandexResponse {
        return $this->fetchJson(
            HttpClient::METHOD_GET,
            self::API_URL,
            array_merge(
                self::PARAMS,
                ['lat' => $this->latitude, 'lon' => $this->longitude],
            )
        );
    }

    /**
     * @param mixed[]|null $data
     * @return mixed[]
     */
    private function fetchJson(string $method, string $url, array $queryParams): YandexResponse {
        $result   = [];
        $response = null;

        try {
            $response = new HttpClient()
                ->connectionTimeoutMilliseconds(5000)
                ->buildRequest($method, $url)
                ->setQueryParams($queryParams)
                ->header(self::AUTH_HTTP_HEADER, $this->apiToken)
                ->header('Accept', 'application/json')
                ->retryOnNetworkErrors(self::REQUEST_RETRY_COUNT, shouldRetryOn5xxHttpStatusCodes: true)
                ->allowBadResponse()
                ->send();

            if (!$response->isSuccessOK()) {
                throw new HttpException("Bad response status: {$response->status}", 0, null, $response);
            }

            $result = $response->getJson();
        } catch (Throwable $e) {
            if (!$response && $e instanceof HttpException) {
                $response = $e->getResponse();
            }
            $this->getLog()->error(Utils::getClassSimpleName($e::class) . ': ' . $e->getMessage());
        }

        $this->logResponse($response);
        return new YandexResponse($result, $response->isSuccessOK());
    }

    /**
     * @param mixed[]|null $data
     */
    private function logResponse(HttpResponse $response): void {
        $method   = $response->getRequest()->method;
        $url      = $response->getRequest()->resolvedUrl;
        $priority = $this->getLogPriority($response);

        $logMessage = "{$method} {$url} status: " . $response->status ?: HttpClient::UNKNOWN_HTTP_STATUS;
        if ($response->body) {
            $logMessage .= "\n{$response->body}";
        }
        $logMessage .= "\nResponse time, ms: {$response->getResponseTimeMilliseconds()}";

        $this->getLog()->log($priority, $logMessage);
    }

    private function getLogPriority(?HttpResponse $response): Level {
        if (!$response || !$response->isSuccessOK()) {
            return Level::Warning;
        }

        return Level::Info;
    }

    private function getLog(): Logger {
        return Super::log('yandex-pogoda');
    }
}
