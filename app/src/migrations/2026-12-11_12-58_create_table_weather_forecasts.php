<?php declare(strict_types=1);

use App\Library\Database\Database;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;

return new class extends Migration {
    public function up(): void {
        Database::schema()->create('weather_forecasts', function (Blueprint $table) {
            $table->increments('forecast_id');
            $table->dateTime('created_datetime');
            $table->string('condition', 255);
            $table->string('icon_url', 255);
            $table->smallInteger('humidity_percent');
            $table->smallInteger('pressure_mm_hg');
            $table->smallInteger('temperature_celsius');
            $table->smallInteger('wind_speed_ms');
            $table->string('wind_direction', 255);

            $table->index('created_datetime');
        });
    }

    public function down(): void {
        Database::schema()->dropIfExists('weather_forecasts');
    }
};
