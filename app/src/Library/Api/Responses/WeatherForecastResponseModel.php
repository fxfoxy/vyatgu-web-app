<?php declare(strict_types=1);

namespace App\Library\Api\Responses;

use App\Library\Database\WeatherForecast;

final class WeatherForecastResponseModel {
    public static function getInfo(WeatherForecast $weather): array {
        return [
            'forecast_id'         => $weather->forecast_id,
            'created_datetime'    => $weather->created_datetime->format('c'),
            'condition'           => $weather->condition,
            'icon_url'            => $weather->icon_url,
            'humidity_percent'    => $weather->humidity_percent,
            'pressure_mm_hg'      => $weather->pressure_mm_hg,
            'temperature_celsius' => $weather->temperature_celsius,
            'wind_speed_ms'       => $weather->wind_speed_ms,
            'wind_direction'      => $weather->wind_direction,
        ];
    }
}
