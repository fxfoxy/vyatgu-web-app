<?php declare(strict_types=1);

use App\Library\Config\EncryptedValue;
use App\Library\Config\EnvironmentsEnum;

$defaultYandexConfig = [
    'pogoda_api_token' => null,
    'latitude'         => null,
    'longitude'        => null,
];

return [
    EnvironmentsEnum::TEST->value => $defaultYandexConfig,
    EnvironmentsEnum::DEV->value  => [
        'pogoda_api_token' => new EncryptedValue('1b66b20ca3a953f79ca1f52da355649e/1RY7kCEUhqdzk2X8Hxjq3F0tc9IgKRj/s7UdF/ClaedJyx7gY5T6XVKm0pzT6Ec'),
        'latitude'         => 55.979517,
        'longitude'        => 37.455125,
    ],
    EnvironmentsEnum::PROD->value => $defaultYandexConfig,
];
