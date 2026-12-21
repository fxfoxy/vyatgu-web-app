import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'

import { ChevronDown, ChevronUp, Cloud, Droplets, Gauge, Wind } from 'lucide-react'

import type { WeatherForecast } from '../model/types'
import { useWeatherForecast } from '../model/useWeatherForecast'

const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
})

function formatUpdated(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return timeFormatter.format(date)
}

type DetailRow = {
  label: string
  value: string
  icon: ReactNode
}

function getDetails(forecast: WeatherForecast): DetailRow[] {
  const iconClass = 'size-4 text-slate-400 dark:text-slate-500'

  return [
    {
      label: 'Влажность',
      value: `${forecast.humidity_percent}%`,
      icon: <Droplets className={iconClass} aria-hidden />,
    },
    {
      label: 'Давление',
      value: `${forecast.pressure_mm_hg} мм рт. ст.`,
      icon: <Gauge className={iconClass} aria-hidden />,
    },
    {
      label: 'Ветер',
      value: `${forecast.wind_speed_ms} м/с, ${forecast.wind_direction}`,
      icon: <Wind className={iconClass} aria-hidden />,
    },
  ]
}

/**
 * Плавающий виджет погоды в стиле чат-иконки: круглая кнопка справа внизу,
 * по клику раскрывается панель с подробным прогнозом над кнопкой.
 */
export function WeatherWidget() {
  const { forecast, isLoading, error } = useWeatherForecast()
  const [isOpen, setIsOpen] = useState(false)

  // Esc закрывает панель, как у чат-виджетов.
  useEffect(() => {
    if (!isOpen) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  const updatedAt = forecast ? formatUpdated(forecast.created_datetime) : ''

  return (
    <div className="fixed right-6 bottom-6 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <div className="w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            {forecast ? (
              <div className="flex items-center gap-3">
                <img
                  src={forecast.icon_url}
                  alt={forecast.condition}
                  className="size-10 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
                    {forecast.temperature_celsius}°
                  </p>
                  <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                    {forecast.condition}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Cloud className="size-8 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {error || 'Прогноз скоро появится — данные обновляются автоматически'}
                </p>
              </div>
            )}
          </div>

          {forecast && (
            <div className="px-4 py-3">
              <dl className="grid gap-2 text-sm">
                {getDetails(forecast).map((detail) => (
                  <div key={detail.label} className="flex items-center gap-2">
                    {detail.icon}
                    <dt className="text-slate-500 dark:text-slate-400">{detail.label}:</dt>
                    <dd className="ml-auto font-medium text-slate-900 dark:text-slate-100">
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {updatedAt && (
                <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                  Обновлено {updatedAt}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={forecast ? `Погода: ${forecast.temperature_celsius}°` : 'Погода'}
        title={forecast ? forecast.condition : 'Прогноз погоды'}
        className="flex h-14 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 shadow-lg transition hover:border-indigo-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-600"
      >
        {isLoading ? (
          <>
            <span
              className="size-6 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700"
              aria-hidden
            />
            <span
              className="h-4 w-8 animate-pulse rounded bg-slate-200 dark:bg-slate-700"
              aria-hidden
            />
          </>
        ) : forecast ? (
          <>
            <img src={forecast.icon_url} alt="" className="size-7" aria-hidden />
            <span className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {forecast.temperature_celsius}°
            </span>
          </>
        ) : (
          <Cloud className="size-7 text-slate-400 dark:text-slate-500" aria-hidden />
        )}

        {isOpen ? (
          <ChevronDown className="size-4 text-slate-400 dark:text-slate-500" aria-hidden />
        ) : (
          <ChevronUp className="size-4 text-slate-400 dark:text-slate-500" aria-hidden />
        )}
      </button>
    </div>
  )
}
