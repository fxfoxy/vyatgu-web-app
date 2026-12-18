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
        'pogoda_api_token' => new EncryptedValue('e295fcb73c335b118985203c8ee6c156ZbAzw6koK8LkZquavaLxuyKl8f5QBiFt14kawJV5XE4j6+Ys+Zhs4XQhgtrsLkBi'),
        'latitude'         => 55.979517,
        'longitude'        => 37.455125,
    ],
    EnvironmentsEnum::PROD->value => $defaultYandexConfig,
];
