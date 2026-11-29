export type WeatherCondition = 'clear' | 'cloudy' | 'rainy'
export type ClearSkyIcon = 'sun' | 'moon'

type WeatherCodeGroup = {
  condition: WeatherCondition
  codes: readonly number[]
}

const weatherCodeGroups: readonly WeatherCodeGroup[] = [
  { condition: 'clear', codes: [0] },
  { condition: 'cloudy', codes: [1, 2, 3, 45, 48, 71, 73, 75, 77, 85, 86] },
  {
    condition: 'rainy',
    codes: [
      51, 53, 55, 56, 57,
      61, 63, 65, 66, 67,
      80, 81, 82,
      95, 96, 99,
    ],
  },
]

const conditionByWeatherCode = new Map<number, WeatherCondition>(
  weatherCodeGroups.flatMap(({ condition, codes }) =>
    codes.map((weatherCode) => [weatherCode, condition] as const),
  ),
)

const clearSkyIconMappings: readonly { isDay: boolean; icon: ClearSkyIcon }[] = [
  { isDay: true, icon: 'sun' },
  { isDay: false, icon: 'moon' },
]

const clearSkyIconByDayNight = new Map<boolean, ClearSkyIcon>(
  clearSkyIconMappings.map(({ isDay, icon }) => [isDay, icon] as const),
)

export function getWeatherCondition(weatherCode: number): WeatherCondition {
  return conditionByWeatherCode.get(weatherCode) ?? 'cloudy'
}

export function getClearSkyIcon(isDay: boolean): ClearSkyIcon {
  const icon = clearSkyIconByDayNight.get(isDay)
  if (!icon) throw new Error(`No clear-sky icon mapped for ${isDay ? 'day' : 'night'}.`)
  return icon
}
