import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { WeatherForecast } from '../model/types'
import { useWeatherForecast } from '../model/useWeatherForecast'
import { WeatherWidget } from './WeatherWidget'

vi.mock('../model/useWeatherForecast', () => ({
  useWeatherForecast: vi.fn(),
}))

const mockedUseWeatherForecast = vi.mocked(useWeatherForecast)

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

function mockState(partial: Partial<ReturnType<typeof useWeatherForecast>>) {
  mockedUseWeatherForecast.mockReturnValue({
    forecast: null,
    isLoading: false,
    error: '',
    reload: vi.fn(),
    ...partial,
  })
}

describe('WeatherWidget', () => {
  it('показывает иконку и температуру на кнопке', () => {
    mockState({ forecast })

    render(<WeatherWidget />)

    const button = screen.getByRole('button', { name: /Погода: -5°/ })
    expect(button.textContent).toContain('-5°')
  })

  it('по клику раскрывает подробный прогноз', async () => {
    mockState({ forecast })

    render(<WeatherWidget />)
    expect(screen.queryByText('93%')).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: /Погода: -5°/ }))

    expect(screen.getByText('небольшой снег')).toBeTruthy()
    expect(screen.getByText('93%')).toBeTruthy()
    expect(screen.getByText('738 мм рт. ст.')).toBeTruthy()
  })

  it('Esc закрывает панель', async () => {
    mockState({ forecast })

    render(<WeatherWidget />)
    await userEvent.click(screen.getByRole('button', { name: /Погода: -5°/ }))
    expect(screen.getByText('93%')).toBeTruthy()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByText('93%')).toBeNull()
  })

  it('без прогноза показывает нейтральное сообщение', async () => {
    mockState({})

    render(<WeatherWidget />)
    await userEvent.click(screen.getByRole('button', { name: 'Погода' }))

    expect(screen.getByText(/Прогноз скоро появится/)).toBeTruthy()
  })
})
