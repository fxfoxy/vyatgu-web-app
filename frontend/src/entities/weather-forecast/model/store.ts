import { ApiError, formatRequestError } from '@/shared/api'
import { createDevStore } from '@/shared/lib/dev-store'
import { createRequestGuard } from '@/shared/lib/request-guard'

import { getWeatherForecast } from '../api'
import type { WeatherForecast } from './types'

const LOAD_ERROR = 'Не удалось загрузить прогноз погоды. Попробуйте ещё раз'

type WeatherForecastStore = {
  /** Прогноз или null, если бэкенд ещё не получил ни одного. */
  forecast: WeatherForecast | null
  isLoading: boolean
  hasLoaded: boolean
  error: string
  load: () => Promise<void>
  reload: () => Promise<void>
  reset: () => void
}

const requestGuard = createRequestGuard()

export const useWeatherForecastStore = createDevStore<WeatherForecastStore>(
  'weather-forecast',
  (set, get) => {
    const fetchForecast = async () => {
      const isCurrent = requestGuard.start()
      set({ isLoading: true, error: '' })

      try {
        const forecast = await getWeatherForecast()
        if (isCurrent()) {
          set({ forecast, hasLoaded: true })
        }
      } catch (requestError) {
        if (isCurrent()) {
          set({
            error: requestError instanceof ApiError ? formatRequestError(requestError) : LOAD_ERROR,
          })
        }
      } finally {
        if (isCurrent()) {
          set({ isLoading: false })
        }
      }
    }

    return {
      forecast: null,
      isLoading: false,
      hasLoaded: false,
      error: '',
      load: async () => {
        if (get().hasLoaded || get().isLoading) {
          return
        }
        await fetchForecast()
      },
      reload: fetchForecast,
      reset: () => {
        requestGuard.invalidate()
        set({ forecast: null, isLoading: false, hasLoaded: false, error: '' })
      },
    }
  },
)
