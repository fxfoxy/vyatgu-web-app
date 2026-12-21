import { useEffect } from 'react'

import { useShallow } from 'zustand/react/shallow'

import { useWeatherForecastStore } from './store'

export function useWeatherForecast() {
  const { forecast, isLoading, hasLoaded, error, reload } = useWeatherForecastStore(
    useShallow((state) => ({
      forecast: state.forecast,
      isLoading: state.isLoading,
      hasLoaded: state.hasLoaded,
      error: state.error,
      reload: state.reload,
    })),
  )

  useEffect(() => {
    void useWeatherForecastStore.getState().load()
  }, [])

  return {
    forecast,
    // До первого успешного ответа показываем загрузку, а не «нет данных».
    isLoading: isLoading || (!hasLoaded && !error),
    error,
    reload,
  }
}
