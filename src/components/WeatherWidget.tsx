'use client'

import { useEffect, useState } from 'react'

// 경기도 안산 (Open-Meteo는 무료이고 API 키가 필요 없다)
const LOCATION_NAME = '안산'
const LATITUDE = 37.3219
const LONGITUDE = 126.8309
const API_URL =
  'https://api.open-meteo.com/v1/forecast' +
  `?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
  '&current=temperature_2m,weather_code,is_day' +
  '&daily=temperature_2m_max,temperature_2m_min' +
  '&timezone=Asia%2FSeoul&forecast_days=1'

const REFRESH_INTERVAL_MS = 30 * 60 * 1000
const REQUEST_TIMEOUT_MS = 8000

interface Weather {
  temperature: number
  max: number
  min: number
  icon: string
  label: string
}

type State = { status: 'loading' } | { status: 'error' } | { status: 'ok'; weather: Weather }

// Open-Meteo 날씨 코드(WMO)를 아이콘과 한글 설명으로 바꾼다.
function describeWeather(code: number, isDay: boolean): { icon: string; label: string } {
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

async function fetchWeather(signal: AbortSignal): Promise<Weather> {
  const res = await fetch(API_URL, { signal })
  if (!res.ok) throw new Error(`weather ${res.status}`)
  const data = await res.json()

  const temperature = data?.current?.temperature_2m
  const code = data?.current?.weather_code
  const isDay = data?.current?.is_day
  const max = data?.daily?.temperature_2m_max?.[0]
  const min = data?.daily?.temperature_2m_min?.[0]
  if (![temperature, code, max, min].every((v) => typeof v === 'number')) {
    throw new Error('weather: unexpected response')
  }

  const { icon, label } = describeWeather(code, isDay === 1)
  return { temperature, max, min, icon, label }
}

const deg = (n: number) => `${Math.round(n)}°`

// 반투명 유리 느낌의 날씨 카드. 불러오기에 실패하면 카드만 조용히 숨기고
// 나머지 화면은 그대로 보여준다.
export default function WeatherWidget() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    let controller: AbortController | undefined

    const load = async () => {
      controller?.abort()
      controller = new AbortController()
      const timeout = setTimeout(() => controller?.abort(), REQUEST_TIMEOUT_MS)
      try {
        const weather = await fetchWeather(controller.signal)
        if (!cancelled) setState({ status: 'ok', weather })
      } catch {
        // 이전에 받아둔 값이 있으면 그대로 두고, 처음부터 실패했다면 카드를 숨긴다.
        if (!cancelled) setState((prev) => (prev.status === 'ok' ? prev : { status: 'error' }))
      } finally {
        clearTimeout(timeout)
      }
    }

    void load()
    const interval = setInterval(load, REFRESH_INTERVAL_MS)

    return () => {
      cancelled = true
      clearInterval(interval)
      controller?.abort()
    }
  }, [])

  if (state.status === 'error') return null

  if (state.status === 'loading') {
    // 아래 아이콘이 밀리지 않도록 같은 높이의 자리만 잡아둔다.
    return <div aria-hidden="true" className="glass h-[88px] animate-pulse rounded-3xl" />
  }

  const { weather } = state
  return (
    <section
      aria-label={`${LOCATION_NAME} 날씨`}
      className="glass anim-rise flex items-center gap-4 rounded-3xl px-5 py-4 text-slate-900 dark:text-white"
    >
      <span className="text-5xl leading-none" aria-hidden="true">
        {weather.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-4xl font-light leading-none tabular-nums">{deg(weather.temperature)}</p>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-white/70">
          {LOCATION_NAME} · {weather.label}
        </p>
      </div>
      <div className="shrink-0 text-right text-sm tabular-nums text-slate-700 dark:text-white/80">
        <p>
          <span className="text-slate-500 dark:text-white/60">최고 </span>
          {deg(weather.max)}
        </p>
        <p className="mt-1">
          <span className="text-slate-500 dark:text-white/60">최저 </span>
          {deg(weather.min)}
        </p>
      </div>
    </section>
  )
}
