import { request } from '@/shared/api'

import type { WeatherForecast } from './model/types'

/**
 * Актуальный прогноз погоды
 *
 * Если в базе ещё нет прогноза, бэкенд отдаёт успешный ответ без полей
 * модели — в этом случае возвращаем null.
 */
export async function getWeatherForecast(): Promise<WeatherForecast | null> {
  const data = await request<Partial<WeatherForecast>>('/api/frontend/weather-forecast/')

  return data.forecast_id === undefined ? null : (data as WeatherForecast)
}
