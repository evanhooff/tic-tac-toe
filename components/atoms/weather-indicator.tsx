'use client'

import { useEffect, useState } from 'react'
import { Cloud, CloudRain, Moon, Sun } from 'lucide-react'

type WeatherResponse = {
  weatherCode: number
  isDay: boolean
}

type WeatherState =
  | { status: 'loading' }
  | { status: 'unavailable' }
  | ({ status: 'ready' } & WeatherResponse)

function isWeatherResponse(value: unknown): value is WeatherResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'weatherCode' in value &&
    typeof value.weatherCode === 'number' &&
    'isDay' in value &&
    typeof value.isDay === 'boolean'
  )
}

function isRainy(weatherCode: number) {
  return (weatherCode >= 51 && weatherCode <= 67) ||
    (weatherCode >= 80 && weatherCode <= 82) ||
    weatherCode === 95 ||
    weatherCode === 96 ||
    weatherCode === 99
}

export default function WeatherIndicator() {
  const [weather, setWeather] = useState<WeatherState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()

    if (!navigator.geolocation) {
      setWeather({ status: 'unavailable' })
      return () => {
        cancelled = true
        controller.abort()
      }
    }

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const latitude = coords.latitude.toFixed(1)
        const longitude = coords.longitude.toFixed(1)

        try {
          const response = await fetch(
            `/api/weather?latitude=${latitude}&longitude=${longitude}`,
            { signal: controller.signal },
          )
          if (!response.ok) throw new Error('Weather request failed.')

          const data: unknown = await response.json()
          if (!isWeatherResponse(data)) throw new Error('Weather response was invalid.')

          if (!cancelled) setWeather({ status: 'ready', ...data })
        } catch {
          if (!cancelled) setWeather({ status: 'unavailable' })
        }
      },
      () => {
        if (!cancelled) setWeather({ status: 'unavailable' })
      },
      { enableHighAccuracy: false, maximumAge: 30 * 60 * 1000, timeout: 10_000 },
    )

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [])

  let Icon = Cloud
  let label = weather.status === 'loading' ? 'Loading local weather' : 'Weather unavailable'
  let iconClassName = 'text-stone-500'

  if (weather.status === 'ready') {
    if (weather.weatherCode === 0) {
      Icon = weather.isDay ? Sun : Moon
      label = weather.isDay ? 'Clear skies' : 'Clear night'
      iconClassName = weather.isDay ? 'text-amber-500' : 'text-indigo-500'
    } else if (isRainy(weather.weatherCode)) {
      Icon = CloudRain
      label = 'Rain or showers'
      iconClassName = 'text-sky-600'
    } else {
      Icon = Cloud
      label = 'Cloudy'
      iconClassName = 'text-stone-500'
    }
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
