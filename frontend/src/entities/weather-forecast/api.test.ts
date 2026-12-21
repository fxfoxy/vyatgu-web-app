import { beforeEach, describe, expect, it, vi } from 'vitest'

import { request } from '@/shared/api'

import { getWeatherForecast } from './api'
import type { WeatherForecast } from './model/types'

vi.mock('@/shared/api', () => ({
  request: vi.fn(),
}))

const mockedRequest = vi.mocked(request)

const forecast: WeatherForecast = {
  forecast_id: 9,
  created_datetime: '2026-12-14T11:39:17+03:00',
  condition: 'небольшой снег',
  icon_url: 'https://yastatic.net/weather/i/icons/funky/dark/bkn_-sn_n.svg',
  humidity_percent: 93,
  pressure_mm_hg: 738,
  temperature_celsius: -5,
  wind_speed_ms: 5,
  wind_direction: 'юго-восточное',
}

describe('getWeatherForecast', () => {
  beforeEach(() => {
    mockedRequest.mockReset()
  })

  it('запрашивает weather-forecast и отдаёт модель', async () => {
    mockedRequest.mockResolvedValue({
      is_successful: true,
      time: '2026-12-14T11:39:17+03:00',
      ...forecast,
    })

    const result = await getWeatherForecast()

    expect(mockedRequest).toHaveBeenCalledWith('/api/frontend/weather-forecast/')
    // Ответ приходит плоским конвертом: поля модели лежат рядом с is_successful/time.
    expect(result).toMatchObject(forecast)
  })

  it('возвращает null, когда бэкенд ответил без полей модели', async () => {
    // Прогноза ещё нет в базе: успешный ответ без полей модели.
    mockedRequest.mockResolvedValue({
      is_successful: true,
      time: '2026-12-14T11:39:17+03:00',
    })

    await expect(getWeatherForecast()).resolves.toBeNull()
  })

  it('пробрасывает ошибку запроса', async () => {
    mockedRequest.mockRejectedValue(new Error('boom'))

    await expect(getWeatherForecast()).rejects.toThrow('boom')
  })
})
