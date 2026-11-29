import { WeatherIndicatorView } from './weather-indicator'

const noOp = () => {}

const meta = {
  title: 'Atoms/WeatherIndicator',
  component: WeatherIndicatorView,
  parameters: {
    layout: 'centered',
  },
  args: {
    onRequestWeather: noOp,
  },
}

export default meta

export const RequestLocation = {
  args: {
    state: { status: 'idle' },
  },
}

export const Locating = {
  args: {
    state: { status: 'locating' },
  },
}

export const LoadingWeather = {
  args: {
    state: { status: 'loading' },
  },
}

export const LocationDenied = {
  args: {
    state: {
      status: 'error',
      message: 'Allow location access in your browser to show local weather.',
    },
  },
}

export const ClearDay = {
  args: {
    state: {
      status: 'ready',
      weather: { weatherCode: 0, isDay: true },
    },
  },
}

export const ClearNight = {
  args: {
    state: {
      status: 'ready',
      weather: { weatherCode: 0, isDay: false },
    },
  },
}

export const Cloudy = {
  args: {
    state: {
      status: 'ready',
      weather: { weatherCode: 3, isDay: true },
    },
  },
}

export const Rainy = {
  args: {
    state: {
      status: 'ready',
      weather: { weatherCode: 61, isDay: true },
    },
  },
}
