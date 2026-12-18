<?php declare(strict_types=1);

namespace App\Library\Tasks;

use App\Library\Database\WeatherForecast;
use App\Library\Framework\CronTaskAbstract;
use App\Library\Weather\YandexPogodaApiClient;
use Carbon\Carbon;

class UpdateWeatherForecastCronTask extends CronTaskAbstract {
    public function execute(): void {
        $hasWeatherForecast = WeatherForecast::where('created_datetime', '>', Carbon::now()->subHour())->exists();
        $this->logger->info('Actual weather forecast is ' . ($hasWeatherForecast ? 'found' : 'not found'));

        if (!$hasWeatherForecast) {
            $weatherForecastModel = YandexPogodaApiClient::getInstance()->getWeatherForecast();
            if (!$weatherForecastModel->isSuccessful) {
                $this->logger->error('Can`t load weather forecast');
                return;
            }

            $newWeatherForecast                      = new WeatherForecast();
            $newWeatherForecast->created_datetime    = new Carbon($weatherForecastModel->time)->setTimezone('Europe/Moscow');
            $newWeatherForecast->condition           = $weatherForecastModel->condition;
            $newWeatherForecast->icon_url            = $weatherForecastModel->iconUrl;
            $newWeatherForecast->humidity_percent    = $weatherForecastModel->humidityPercent;
            $newWeatherForecast->pressure_mm_hg      = $weatherForecastModel->pressureMmHg;
            $newWeatherForecast->temperature_celsius = $weatherForecastModel->temperatureCelsius;
            $newWeatherForecast->wind_speed_ms       = $weatherForecastModel->windSpeedMs;
            $newWeatherForecast->wind_direction      = $weatherForecastModel->windDirection;
            $newWeatherForecast->save();

            $this->logger->info("New weather forecast #{$newWeatherForecast->forecast_id} added");

            // Зачистку старых прогнозов делаем раз в час, после получения нового
            $deletedForecastsCount = WeatherForecast::where('created_datetime', '<=', Carbon::now()->subWeek())->delete();
            $this->logger->info("Deleted {$deletedForecastsCount} weather forecasts'");
        }
    }
}
