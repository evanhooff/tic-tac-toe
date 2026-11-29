'use client'

import { useEffect, useRef, useState } from 'react'

export type LocalWeather = {
  weatherCode: number
  isDay: boolean
}

type WeatherStatus = 'idle' | 'locating' | 'loading' | 'ready'

function isLocalWeather(value: unknown): value is LocalWeather {
  return (
    typeof value === 'object' &&
    value !== null &&
    'weatherCode' in value &&
    typeof value.weatherCode === 'number' &&
    'isDay' in value &&
    typeof value.isDay === 'boolean'
  )
}

export function useLocalWeather() {
  const [weather, setWeather] = useState<LocalWeather | null>(null)
  const [status, setStatus] = useState<WeatherStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const requestController = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => {
      requestController.current?.abort()
    }
  }, [])

  async function fetchWeather(
    latitude: number,
    longitude: number,
    controller: AbortController,
  ) {
    try {
      const response = await fetch(
        `/api/weather?latitude=${latitude.toFixed(1)}&longitude=${longitude.toFixed(1)}`,
        { signal: controller.signal },
      )
      if (!response.ok) throw new Error('Weather request failed.')

      const data: unknown = await response.json()
      if (!isLocalWeather(data)) throw new Error('Weather response was invalid.')

      if (controller.signal.aborted) return
      setWeather(data)
      setStatus('ready')
    } catch {
      if (controller.signal.aborted) return
      setStatus('idle')
      setError('Weather could not be loaded. Please try again.')
    }
  }

  function requestWeather() {
    setError(null)

    if (!navigator.geolocation) {
      setError('Location is not available in this browser.')
      return
    }

    requestController.current?.abort()
    const controller = new AbortController()
    requestController.current = controller
    setStatus('locating')

    try {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (controller.signal.aborted) return
          setStatus('loading')
          void fetchWeather(coords.latitude, coords.longitude, controller)
        },
        (cause) => {
          if (controller.signal.aborted) return
          setStatus('idle')
          setError(
            cause.code === 1
              ? 'Allow location access in your browser to show local weather.'
              : cause.code === 3
                ? 'Location request timed out. Please try again.'
                : 'Your location could not be determined.',
          )
        },
        { enableHighAccuracy: false, maximumAge: 30 * 60 * 1000, timeout: 10_000 },
      )
    } catch {
      setStatus('idle')
      setError('Could not request your location. Please try again.')
    }
  }

  return {
    weather,
    status,
    error,
    requestWeather,
  }
}
