'use client'

import { useSyncExternalStore } from 'react'

// 날씨 위젯이 받아온 "지금 날씨"를 배경 효과 쪽에 전달하는 작은 저장소.
// (같은 데이터를 효과 쪽에서 또 불러오지 않도록 한 번만 받아서 나눠 쓴다.)
export interface WeatherCondition {
  /** Open-Meteo 날씨 코드(WMO) */
  code: number
  isDay: boolean
}

export type EffectKind = 'rain' | 'snow' | 'stars' | 'clouds' | 'sun'

let current: WeatherCondition | null = null
const listeners = new Set<() => void>()

export function publishWeather(next: WeatherCondition | null) {
  if (current?.code === next?.code && current?.isDay === next?.isDay) return
  current = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useWeatherCondition(): WeatherCondition | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  )
}

/** 날씨 코드 → 보여줄 효과. 효과가 없는 날씨(안개 등 애매한 경우 포함)는 null */
export function effectFor(condition: WeatherCondition | null): EffectKind | null {
  if (!condition) return null
  const { code, isDay } = condition
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'rain' // 비·소나기·천둥번개
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'
  if (code === 2 || code === 3 || code === 45 || code === 48) return 'clouds' // 구름 많음·흐림·안개
  if (code === 0 || code === 1) return isDay ? 'sun' : 'stars'
  return null
}

declare global {
  interface Window {
    /** 개발 중 확인용: 콘솔에서 window.__scWeather({ code: 61, isDay: true }) 처럼 날씨를 바꿔 볼 수 있다. */
    __scWeather?: typeof publishWeather
  }
}
// 배포본(production)에는 들어가지 않는다.
if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') {
  window.__scWeather = publishWeather
}
