'use client'

import { Cloud, CloudRain, LoaderCircle, MapPin, Moon, Sun } from 'lucide-react'
import { useLocalWeather, type LocalWeatherState } from '@/hooks/useLocalWeather'
import { getClearSkyIcon, getWeatherCondition } from '@/lib/weather-code'

type WeatherIndicatorViewProps = {
  state: LocalWeatherState
  onRequestWeather: () => void
}

export function WeatherIndicatorView({
  state,
  onRequestWeather,
}: WeatherIndicatorViewProps) {
  if (state.status !== 'ready') {
    const isBusy = state.status === 'locating' || state.status === 'loading'

    return (
      <div className="inline-flex flex-col items-end gap-1" aria-live="polite">
        <button
          type="button"
          onClick={onRequestWeather}
          disabled={isBusy}
          aria-label="Show local weather using your location"
          title="Allow location access to show local weather"
          className="grid size-9 flex-none cursor-pointer place-items-center rounded-lg border border-stone-200 bg-transparent text-stone-500 hover:bg-stone-100 focus-visible:outline-3 focus-visible:outline-emerald-300 focus-visible:outline-offset-3 disabled:cursor-wait disabled:opacity-60"
        >
          {isBusy ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <MapPin className="size-4" aria-hidden="true" />
          )}
        </button>
        {state.status === 'error' && (
          <span className="max-w-40 text-right text-[10px] text-stone-500" role="status">
            {state.message}
          </span>
        )}
      </div>
    )
  }

  let Icon = Cloud
  let label = 'Cloudy'
  let iconClassName = 'text-stone-500'

  const condition = getWeatherCondition(state.weather.weatherCode)

  if (condition === 'clear') {
    const clearSkyIcon = getClearSkyIcon(state.weather.isDay)
    const isDay = clearSkyIcon === 'sun'
    Icon = isDay ? Sun : Moon
    label = isDay ? 'Clear skies' : 'Clear night'
    iconClassName = isDay ? 'text-amber-500' : 'text-indigo-500'
  } else if (condition === 'rainy') {
    Icon = CloudRain
    label = 'Rain or showers'
    iconClassName = 'text-sky-600'
  }

  return (
    <div className="inline-flex items-center gap-2" aria-live="polite">
      <span className={iconClassName} role="img" aria-label={label}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <a
        href="https://open-meteo.com/"
        target="_blank"
        rel="noreferrer"
        className="text-[10px] text-stone-400 underline-offset-2 hover:underline"
      >
        Weather by Open-Meteo
      </a>
    </div>
  )
}

export default function WeatherIndicator() {
  const { state, requestWeather } = useLocalWeather()
  return <WeatherIndicatorView state={state} onRequestWeather={requestWeather} />
}
