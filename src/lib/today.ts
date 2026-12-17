'use client'

import { useSyncExternalStore } from 'react'

// 기기의 오늘 날짜("YYYY-MM-DD")를 알려주는 훅. 자정이 지나거나 앱으로 돌아오면 저절로 바뀐다.
// 미리 만든 HTML(서버)에는 날짜를 굳히지 않으려고 서버에서는 null 이다.
const pad = (n: number) => String(n).padStart(2, '0')

function readTodayKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function subscribe(listener: () => void) {
  // 값(문자열)이 그대로면 React 가 다시 그리지 않으니, 1분마다 알려주기만 해도 충분하다.
  const interval = setInterval(listener, 60_000)
  const onVisible = () => {
    if (document.visibilityState === 'visible') listener()
  }
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    clearInterval(interval)
    document.removeEventListener('visibilitychange', onVisible)
  }
}

export function useTodayKey(): string | null {
  return useSyncExternalStore(subscribe, readTodayKey, () => null)
}

/** "YYYY-MM-DD" → 1970-01-01 부터 지난 날 수 (같은 날이면 항상 같은 값) */
export function dayNumberOf(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000)
}

// ───────────── 달 모양 ─────────────
// 평균 삭망월(29.53일)로 계산한 근사값이라 실제 천문 달력과 하루쯤 다를 수 있다.
const SYNODIC_MONTH = 29.530588853
const REFERENCE_NEW_MOON_JD = 2451550.1 // 2000-01-06 18:14 UTC 의 신월

const MOON_PHASES = [
  { emoji: '🌑', name: '신월' },
  { emoji: '🌒', name: '초승달' },
  { emoji: '🌓', name: '상현달' },
  { emoji: '🌔', name: '차오르는 달' },
  { emoji: '🌕', name: '보름달' },
  { emoji: '🌖', name: '기우는 달' },
  { emoji: '🌗', name: '하현달' },
  { emoji: '🌘', name: '그믐달' },
]

export function moonPhaseOf(dateKey: string): { emoji: string; name: string } {
  const [y, m, d] = dateKey.split('-').map(Number)
  // 한국 시간 낮 12시(= UTC 03시) 기준
  const jd = Date.UTC(y, m - 1, d, 3) / 86_400_000 + 2440587.5
  const age = (((jd - REFERENCE_NEW_MOON_JD) % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH
  return MOON_PHASES[Math.floor((age / SYNODIC_MONTH) * 8 + 0.5) % 8]
}

// ───────────── 올해 진행률 ─────────────
export function yearProgressOf(dateKey: string): { year: number; percent: number } {
  const [y, m, d] = dateKey.split('-').map(Number)
  const startOfYear = Date.UTC(y, 0, 1)
  const dayOfYear = Math.round((Date.UTC(y, m - 1, d) - startOfYear) / 86_400_000) + 1
  const daysInYear = Math.round((Date.UTC(y + 1, 0, 1) - startOfYear) / 86_400_000)
  // 12월 31일도 100%가 되지 않게 내림한다(그 해가 끝나야 100%).
  return { year: y, percent: Math.min(99, Math.floor((dayOfYear / daysInYear) * 100)) }
}
