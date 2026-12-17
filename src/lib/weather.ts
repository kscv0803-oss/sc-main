// 날씨/미세먼지 데이터 가져오기와 해석. Open-Meteo는 무료이고 API 키가 필요 없다.
// 위치는 경기도 안산 기준.

export const LOCATION_NAME = '안산'
const LATITUDE = 37.3219
const LONGITUDE = 126.8309

const FORECAST_URL =
  'https://api.open-meteo.com/v1/forecast' +
  `?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
  '&current=temperature_2m,weather_code,is_day' +
  '&hourly=temperature_2m,weather_code,precipitation_probability,is_day' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
  '&timezone=Asia%2FSeoul&forecast_days=7'

const AIR_QUALITY_URL =
  'https://air-quality-api.open-meteo.com/v1/air-quality' +
  `?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
  '&current=pm10,pm2_5&timezone=Asia%2FSeoul'

const SUN_URL =
  'https://api.open-meteo.com/v1/forecast' +
  `?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
  '&daily=sunrise,sunset&timezone=Asia%2FSeoul&forecast_days=1'

export const REFRESH_INTERVAL_MS = 30 * 60 * 1000
const REQUEST_TIMEOUT_MS = 8000
const HOURLY_COUNT = 12
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

// ───────────────────────── 날씨 아이콘 ─────────────────────────

// Open-Meteo 날씨 코드(WMO)를 아이콘과 한글 설명으로 바꾼다.
export function describeWeather(code: number, isDay: boolean): { icon: string; label: string } {
  if (code === 0) return isDay ? { icon: '☀️', label: '맑음' } : { icon: '🌙', label: '맑음' }
  if (code === 1 || code === 2) return { icon: isDay ? '🌤️' : '☁️', label: '구름 조금' }
  if (code === 3) return { icon: '☁️', label: '흐림' }
  if (code === 45 || code === 48) return { icon: '🌫️', label: '안개' }
  if (code >= 51 && code <= 57) return { icon: '🌦️', label: '이슬비' }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { icon: '🌧️', label: '비' }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { icon: '❄️', label: '눈' }
  if (code >= 95) return { icon: '⛈️', label: '천둥번개' }
  return { icon: '☁️', label: '흐림' }
}

// ───────────────────────── 예보 ─────────────────────────

export interface HourlyItem {
  label: string
  icon: string
  temperature: number
  rainProbability: number | null
}

export interface DailyItem {
  label: string
  icon: string
  min: number
  max: number
  rainProbability: number | null
}

export interface Forecast {
  current: { temperature: number; icon: string; label: string; code: number; isDay: boolean }
  today: { max: number; min: number; rainProbability: number | null }
  hourly: HourlyItem[]
  daily: DailyItem[]
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const numOrNull = (v: unknown): number | null => (isNum(v) ? v : null)

async function fetchJson(url: string, signal: AbortSignal) {
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`request failed: ${res.status}`)
  return res.json()
}

export async function fetchForecast(signal: AbortSignal): Promise<Forecast> {
  const data = await fetchJson(FORECAST_URL, signal)

  const cur = data?.current
  const h = data?.hourly
  const d = data?.daily
  if (!isNum(cur?.temperature_2m) || !isNum(cur?.weather_code)) throw new Error('forecast: bad current')
  if (!Array.isArray(h?.time) || !Array.isArray(d?.time)) throw new Error('forecast: bad arrays')

  const now = describeWeather(cur.weather_code, cur.is_day === 1)

  // 시간별: 지금 시각(서울 기준 문자열의 '시')에 해당하는 칸부터 12칸.
  // 문자열끼리 비교하므로 기기의 시간대와 상관없이 맞다.
  const hourKey = String(cur.time ?? '').slice(0, 13)
  const start = Math.max(0, h.time.findIndex((t: string) => t.startsWith(hourKey)))
  const hourly: HourlyItem[] = []
  for (let i = start; i < Math.min(h.time.length, start + HOURLY_COUNT); i++) {
    const temperature = h.temperature_2m?.[i]
    const code = h.weather_code?.[i]
    if (!isNum(temperature) || !isNum(code)) continue
    const { icon } = describeWeather(code, h.is_day?.[i] === 1)
    hourly.push({
      label: i === start ? '지금' : `${Number(h.time[i].slice(11, 13))}시`,
      icon,
      temperature,
      rainProbability: numOrNull(h.precipitation_probability?.[i]),
    })
  }
  if (hourly.length === 0) throw new Error('forecast: no hourly data')

  // 주간: 7일
  const daily: DailyItem[] = []
  for (let i = 0; i < d.time.length; i++) {
    const min = d.temperature_2m_min?.[i]
    const max = d.temperature_2m_max?.[i]
    const code = d.weather_code?.[i]
    if (!isNum(min) || !isNum(max) || !isNum(code)) continue
    const [y, m, day] = String(d.time[i]).split('-').map(Number)
    daily.push({
      label: i === 0 ? '오늘' : WEEKDAYS[new Date(y, m - 1, day).getDay()],
      icon: describeWeather(code, true).icon,
      min,
      max,
      rainProbability: numOrNull(d.precipitation_probability_max?.[i]),
    })
  }
  if (daily.length === 0) throw new Error('forecast: no daily data')

  return {
    current: {
      temperature: cur.temperature_2m,
      icon: now.icon,
      label: now.label,
      code: cur.weather_code,
      isDay: cur.is_day === 1,
    },
    today: { max: daily[0].max, min: daily[0].min, rainProbability: daily[0].rainProbability },
    hourly,
    daily,
  }
}

// ───────────────────────── 미세먼지 ─────────────────────────

export interface AirQuality {
  pm10: number
  pm25: number
}

export async function fetchAirQuality(signal: AbortSignal): Promise<AirQuality> {
  const data = await fetchJson(AIR_QUALITY_URL, signal)
  const pm10 = data?.current?.pm10
  const pm25 = data?.current?.pm2_5
  if (!isNum(pm10) || !isNum(pm25)) throw new Error('air quality: bad response')
  return { pm10, pm25 }
}

export interface DustGrade {
  level: 0 | 1 | 2 | 3
  label: string
  /** 등급 색(흰 글씨가 잘 보이는 진한 색) */
  color: string
}

const GRADES: DustGrade[] = [
  { level: 0, label: '좋음', color: '#2563eb' }, // 파랑
  { level: 1, label: '보통', color: '#16a34a' }, // 초록
  { level: 2, label: '나쁨', color: '#ea580c' }, // 주황
  { level: 3, label: '매우나쁨', color: '#dc2626' }, // 빨강
]

// 한국 기준 등급. 경계값이 겹치지 않게 반올림한 정수로 판정한다.
// PM10: 0~30 / 31~80 / 81~150 / 151~   PM2.5: 0~15 / 16~35 / 36~75 / 76~
function gradeBy(value: number, limits: [number, number, number]): DustGrade {
  const v = Math.round(value)
  if (v <= limits[0]) return GRADES[0]
  if (v <= limits[1]) return GRADES[1]
  if (v <= limits[2]) return GRADES[2]
  return GRADES[3]
}

export const gradePm10 = (value: number) => gradeBy(value, [30, 80, 150])
export const gradePm25 = (value: number) => gradeBy(value, [15, 35, 75])

// ───────────────────────── 한 줄 안내 ─────────────────────────

const RAIN_ADVICE_THRESHOLD = 50

export function buildAdvice(forecast: Forecast | null, air: AirQuality | null): string[] {
  const advice: string[] = []
  const rain = forecast?.today.rainProbability
  if (rain != null && rain >= RAIN_ADVICE_THRESHOLD) advice.push('오늘 우산 챙기세요 ☔')
  if (air && (gradePm10(air.pm10).level >= 2 || gradePm25(air.pm25).level >= 2)) {
    advice.push('마스크 챙기세요 😷')
  }
  return advice
}

// ───────────────────────── 일출 · 일몰 ─────────────────────────

export interface SunTimes {
  /** "07:35" 처럼 한국 시간 24시간제 */
  sunrise: string
  sunset: string
}

export async function fetchSunTimes(signal: AbortSignal): Promise<SunTimes> {
  const data = await fetchJson(SUN_URL, signal)
  // Open-Meteo 는 "2026-12-17T07:35" 형태(요청한 시간대 기준)로 준다.
  const pick = (v: unknown) => (typeof v === 'string' && /T\d{2}:\d{2}/.test(v) ? v.slice(11, 16) : null)
  const sunrise = pick(data?.daily?.sunrise?.[0])
  const sunset = pick(data?.daily?.sunset?.[0])
  if (!sunrise || !sunset) throw new Error('sun: bad response')
  return { sunrise, sunset }
}

// ───────────────────────── 공용 ─────────────────────────

/** 시간 초과(8초)를 걸어 주는 fetch 실행기. 새 요청이 시작되면 이전 요청은 취소한다. */
export async function withTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  controller: AbortController,
): Promise<T> {
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    return await run(controller.signal)
  } finally {
    clearTimeout(timeout)
  }
}
