'use client'

import { useEffect, useState } from 'react'
import { publishWeather } from '@/lib/weatherCondition'
import { DustCard, HourlyCard, WeeklyCard } from '@/components/WeatherDetails'
import {
  buildAdvice,
  fetchAirQuality,
  fetchForecast,
  LOCATION_NAME,
  REFRESH_INTERVAL_MS,
  withTimeout,
} from '@/lib/weather'

type State<T> = { status: 'loading' } | { status: 'error' } | { status: 'ok'; data: T }

// 처음에 한 번 불러오고, 30분마다(그리고 앱으로 돌아왔을 때 30분이 지났으면) 다시 불러온다.
// 새로고침에 실패하면 이전에 받아둔 값을 그대로 보여주고, 처음부터 실패한 경우만 error.
function usePolled<T>(fetcher: (signal: AbortSignal) => Promise<T>): State<T> {
  const [state, setState] = useState<State<T>>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    let controller: AbortController | undefined
    let lastLoaded = 0

    const load = async () => {
      controller?.abort()
      const current = new AbortController()
      controller = current
      try {
        const data = await withTimeout(fetcher, current)
        if (!cancelled) {
          lastLoaded = Date.now()
          setState({ status: 'ok', data })
        }
      } catch {
        if (!cancelled) setState((prev) => (prev.status === 'ok' ? prev : { status: 'error' }))
      }
    }

    void load()
    const interval = setInterval(load, REFRESH_INTERVAL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastLoaded > REFRESH_INTERVAL_MS) {
        void load()
      }
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
      controller?.abort()
    }
  }, [fetcher])

  return state
}

const deg = (n: number) => `${Math.round(n)}°`

// 반투명 유리 느낌의 날씨 카드. 누르면 미세먼지·시간별·주간 날씨가 아래로 펼쳐진다.
// 예보/미세먼지는 따로 불러오고, 실패한 칸만 조용히 숨긴다.
export default function WeatherWidget() {
  const forecastState = usePolled(fetchForecast)
  const airState = usePolled(fetchAirQuality)
  const [open, setOpen] = useState(false)

  const forecast = forecastState.status === 'ok' ? forecastState.data : null
  const air = airState.status === 'ok' ? airState.data : null

  // 배경 날씨 효과(비·눈·별·구름…)가 같은 날씨를 쓰도록 알려준다.
  const code = forecast?.current.code
  const isDay = forecast?.current.isDay
  useEffect(() => {
    publishWeather(code === undefined || isDay === undefined ? null : { code, isDay })
  }, [code, isDay])

  if (forecastState.status === 'error' && airState.status === 'error') return null

  if (forecastState.status === 'loading') {
    // 아래 아이콘이 밀리지 않도록 같은 높이의 자리만 잡아둔다.
    return <div aria-hidden="true" className="glass h-[96px] animate-pulse rounded-3xl" />
  }

  // 예보를 못 불러왔으면 요약 카드와 펼침 버튼은 없애고, 받아온 칸(미세먼지)만 바로 보여준다.
  const expanded = open || forecast === null
  const advice = buildAdvice(forecast, air)

  return (
    <div className="anim-rise flex flex-col">
      {forecast && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="weather-details"
          aria-label={`${LOCATION_NAME} 날씨, 눌러서 자세히 ${open ? '접기' : '보기'}`}
          className="glass flex w-full touch-manipulation items-center gap-4 rounded-3xl px-5 py-4 text-left text-slate-900 transition-transform duration-150 [-webkit-tap-highlight-color:transparent] active:scale-[0.98] dark:text-white"
        >
          <span className="text-5xl leading-none" aria-hidden="true">
            {forecast.current.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-4xl font-light leading-none tabular-nums">
              {deg(forecast.current.temperature)}
            </p>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-white/70">
              {LOCATION_NAME} · {forecast.current.label}
            </p>
          </div>
          <div className="shrink-0 text-right text-sm tabular-nums text-slate-700 dark:text-white/80">
            <p>
              <span className="text-slate-500 dark:text-white/60">최고 </span>
              {deg(forecast.today.max)}
            </p>
            <p className="mt-1">
              <span className="text-slate-500 dark:text-white/60">최저 </span>
              {deg(forecast.today.min)}
            </p>
          </div>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`shrink-0 text-slate-500 transition-transform duration-300 dark:text-white/60 ${open ? 'rotate-180' : ''}`}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      )}

      {advice.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {advice.map((text) => (
            <p
              key={text}
              className="glass rounded-full px-4 py-2 text-sm font-medium text-slate-800 dark:text-white"
            >
              {text}
            </p>
          ))}
        </div>
      )}

      {/* 0fr → 1fr 로 높이가 부드럽게 늘어난다. 닫혀 있는 동안은 탭 이동/스크린 리더에서도 빼둔다. */}
      <div
        id="weather-details"
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="-mx-6 overflow-hidden px-6" inert={!expanded}>
          <div className="flex flex-col gap-3 pt-3">
            {air && <DustCard air={air} />}
            {forecast && <HourlyCard items={forecast.hourly} />}
            {forecast && <WeeklyCard items={forecast.daily} />}
          </div>
        </div>
      </div>
    </div>
  )
}
