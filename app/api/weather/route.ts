const cacheSeconds = 1800

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function serviceUnavailable() {
  return Response.json(
    { error: 'Weather service is unavailable.' },
    { status: 502 },
  )
}

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams
  const latitudeParam = searchParams.get('latitude')
  const longitudeParam = searchParams.get('longitude')

  if (!latitudeParam?.trim() || !longitudeParam?.trim()) {
    return Response.json({ error: 'Latitude and longitude are required.' }, { status: 400 })
  }

  const latitude = Number(latitudeParam)
  const longitude = Number(longitudeParam)
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return Response.json({ error: 'Coordinates are invalid.' }, { status: 400 })
  }

  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.searchParams.set('latitude', latitude.toFixed(1))
  url.searchParams.set('longitude', longitude.toFixed(1))
  url.searchParams.set('current', 'weather_code,is_day')
  url.searchParams.set('timezone', 'auto')

  let response: Response
  try {
    response = await fetch(url, { next: { revalidate: cacheSeconds } })
  } catch {
    return serviceUnavailable()
  }

  if (!response.ok) return serviceUnavailable()

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    return serviceUnavailable()
  }

  if (!isRecord(payload) || !isRecord(payload.current)) {
    return serviceUnavailable()
  }

  const { weather_code: weatherCode, is_day: isDay } = payload.current
  if (
    typeof weatherCode !== 'number' ||
    (isDay !== 0 && isDay !== 1)
  ) {
    return serviceUnavailable()
  }

  return Response.json(
    { weatherCode, isDay: isDay === 1 },
    {
      headers: {
        'Cache-Control': `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds * 2}`,
      },
    },
  )
}
