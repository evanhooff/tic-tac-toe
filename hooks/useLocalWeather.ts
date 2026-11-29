'use client'

import { useEffect, useRef, useState } from 'react'

export type LocalWeather = {
  weatherCode: number
  isDay: boolean
}

export type LocalWeatherState =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; weather: LocalWeather }

const permissionDeniedCode = 1
const timeoutCode = 3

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
  const [state, setState] = useState<LocalWeatherState>({ status: 'idle' })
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
      // Round coordinates to share cached weather across nearby users.
      const response = await fetch(
        `/api/weather?latitude=${latitude.toFixed(1)}&longitude=${longitude.toFixed(1)}`,
        { signal: controller.signal },
      )
      if (!response.ok) throw new Error('Weather request failed.')

      const data: unknown = await response.json()
      if (!isLocalWeather(data)) throw new Error('Weather response was invalid.')

      if (!controller.signal.aborted) {
        setState({ status: 'ready', weather: data })
      }
    } catch {
      if (!controller.signal.aborted) {
        setState({
          status: 'error',
          message: 'Weather could not be loaded. Please try again.',
        })
      }
    }
  }

  function requestWeather() {
    if (!navigator.geolocation) {
      setState({
        status: 'error',
        message: 'Location is not available in this browser.',
      })
      return
    }

    requestController.current?.abort()
    const controller = new AbortController()
    requestController.current = controller
    setState({ status: 'locating' })

    try {
      // Request location from the click handler to keep the browser prompt user-initiated.
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (controller.signal.aborted) return
          setState({ status: 'loading' })
          void fetchWeather(coords.latitude, coords.longitude, controller)
        },
        (cause) => {
          if (controller.signal.aborted) return
          setState({
            status: 'error',
            message:
              cause.code === permissionDeniedCode
                ? 'Allow location access in your browser to show local weather.'
                : cause.code === timeoutCode
                  ? 'Location request timed out. Please try again.'
                  : 'Your location could not be determined.',
          })
        },
        { enableHighAccuracy: false, maximumAge: 30 * 60 * 1000, timeout: 10_000 },
      )
    } catch {
      setState({
        status: 'error',
        message: 'Could not request your location. Please try again.',
      })
    }
  }

  return { state, requestWeather }
}
