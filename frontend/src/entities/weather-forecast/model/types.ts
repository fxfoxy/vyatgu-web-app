/**
 * Прогноз погоды — в том виде, в каком его отдаёт бэкенд
 * (см. WeatherForecastResponseModel в app/src/Library/Api/Responses).
 */
export type WeatherForecast = {
  forecast_id: number
  created_datetime: string
  /** Текст на русском: «ясно», «небольшой снег» и т. п. */
  condition: string
  /** Ссылка на SVG-иконку Яндекс.Погоды. */
  icon_url: string
  humidity_percent: number
  pressure_mm_hg: number
  temperature_celsius: number
  wind_speed_ms: number
  /** Текст на русском: «юго-восточное», «штиль» и т. п. */
  wind_direction: string
}
