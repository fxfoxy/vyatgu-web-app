<?php declare(strict_types=1);

namespace App\Library\Weather;

final class YandexResponse {
    private const string ICON_URL = 'https://yastatic.net/weather/i/icons/funky/dark/';

    private const array CONDITIONS = [
        'clear'                  => 'ясно',
        'partly-cloudy'          => 'малооблачно',
        'cloudy'                 => 'облачно с прояснениями',
        'overcast'               => 'пасмурно',
        'light-rain'             => 'небольшой дождь',
        'rain'                   => 'дождь',
        'heavy-rain'             => 'сильный дождь',
        'showers'                => 'ливень',
        'wet-snow'               => 'дождь со снегом',
        'light-snow'             => 'небольшой снег',
        'snow'                   => 'снег',
        'snow-showers'           => 'снегопад',
        'hail'                   => 'град',
        'thunderstorm'           => 'гроза',
        'thunderstorm-with-rain' => 'дождь с грозой',
        'thunderstorm-with-hail' => 'гроза с градом',
    ];

    private const array WIND_DIRECTIONS = [
        'nw' => 'северо-западное',
        'n'  => 'северное',
        'ne' => 'северо-восточное',
        'e'  => 'восточное',
        'se' => 'юго-восточное',
        's'  => 'южное',
        'sw' => 'юго-западное',
        'w'  => 'западное',
        'c'  => 'штиль',
    ];

    public readonly bool $isSuccessful;
    public readonly int $time;
    public readonly string $condition;
    public readonly string $iconUrl;
    public readonly int $humidityPercent;
    public readonly int $pressureMmHg;
    public readonly int $temperatureCelsius;
    public readonly int $windSpeedMs;
    public readonly string $windDirection;

    public function __construct(array $jsonData, bool $isSuccessful) {
        $this->isSuccessful = $isSuccessful;

        if ($isSuccessful) {
            $this->time               = $jsonData['fact']['uptime'];
            $this->condition          = self::CONDITIONS[$jsonData['fact']['condition']] ?? '?';
            $this->iconUrl            = self::ICON_URL . $jsonData['fact']['icon'] . '.svg';
            $this->humidityPercent    = $jsonData['fact']['humidity'];
            $this->pressureMmHg       = $jsonData['fact']['pressure_mm'];
            $this->temperatureCelsius = $jsonData['fact']['temp'];
            $this->windSpeedMs        = $jsonData['fact']['wind_speed'];
            $this->windDirection      = self::WIND_DIRECTIONS[$jsonData['fact']['wind_dir']] ?? '?';
        }
    }
}
