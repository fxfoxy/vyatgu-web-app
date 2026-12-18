<?php declare(strict_types=1);

namespace App\Library\Database;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int       $forecast_id
 * @property Carbon    $created_datetime
 * @property string    $condition
 * @property string    $icon_url
 * @property int       $humidity_percent
 * @property int       $pressure_mm_hg
 * @property int       $temperature_celsius
 * @property int       $wind_speed_ms
 * @property string    $wind_direction
 */
final class WeatherForecast extends Model {
    /**
     * @var bool
     */
    public $timestamps = false;

    /**
     * @var string
     */
    protected $primaryKey = 'forecast_id';

    protected function casts(): array {
        return [
            'created_datetime' => 'datetime',
        ];
    }
}
