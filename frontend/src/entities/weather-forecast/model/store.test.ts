import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getWeatherForecast } from '../api'
import { useWeatherForecastStore } from './store'
import type { WeatherForecast } from './types'

vi.mock('../api', () => ({
  getWeatherForecast: vi.fn(),
}))

const mockedGetForecast = vi.mocked(getWeatherForecast)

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

describe('useWeatherForecastStore', () => {
  beforeEach(() => {
    mockedGetForecast.mockReset()
    useWeatherForecastStore.getState().reset()
  })

  it('load() загружает прогноз', async () => {
    mockedGetForecast.mockResolvedValue(forecast)

    await useWeatherForecastStore.getState().load()

    const state = useWeatherForecastStore.getState()
    expect(state.forecast).toEqual(forecast)
    expect(state.hasLoaded).toBe(true)
    expect(state.isLoading).toBe(false)
    expect(state.error).toBe('')
  })

  it('load() допускает null — прогноза ещё нет', async () => {
    mockedGetForecast.mockResolvedValue(null)

    await useWeatherForecastStore.getState().load()

    const state = useWeatherForecastStore.getState()
    expect(state.forecast).toBeNull()
    expect(state.hasLoaded).toBe(true)
  })

  it('load() повторно не срабатывает, если данные уже загружены', async () => {
    mockedGetForecast.mockResolvedValue(forecast)

    await useWeatherForecastStore.getState().load()
    await useWeatherForecastStore.getState().load()

    expect(mockedGetForecast).toHaveBeenCalledTimes(1)
  })

  it('ошибка запроса попадает в error', async () => {
    mockedGetForecast.mockRejectedValue(new Error('boom'))

    await useWeatherForecastStore.getState().load()

    const state = useWeatherForecastStore.getState()
    expect(state.error).toBe('Не удалось загрузить прогноз погоды. Попробуйте ещё раз')
    expect(state.isLoading).toBe(false)
  })

  it('reset() очищает состояние', async () => {
    mockedGetForecast.mockResolvedValue(forecast)
    await useWeatherForecastStore.getState().load()

    useWeatherForecastStore.getState().reset()

    expect(useWeatherForecastStore.getState()).toMatchObject({
      forecast: null,
      hasLoaded: false,
      isLoading: false,
      error: '',
    })
  })
})
