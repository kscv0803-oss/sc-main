'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { HOME_SETTINGS_KEY, type BgChoice } from '@/lib/background'

// "홈 꾸미기" 설정. localStorage(키: HOME_SETTINGS_KEY) 한 곳에 JSON 으로 모아 저장한다(앞으로 설정이 늘면 여기에 추가).

export interface HomeSettings {
  background: BgChoice
  weatherEffects: boolean
}

export const DEFAULT_SETTINGS: HomeSettings = {
  background: 'auto',
  weatherEffects: true,
}

const BACKGROUND_IDS: BgChoice[] = ['auto', 'sky', 'sunset', 'forest', 'lavender', 'ocean', 'night']

// 저장된 값이 깨졌거나 예전 형식이어도 항목별로 검사해서, 알 수 없는 값은 기본값으로 돌린다.
export function parseSettings(raw: string | null): HomeSettings {
  if (!raw) return DEFAULT_SETTINGS
  try {
    const data = JSON.parse(raw) as Partial<HomeSettings> | null
    return {
      background: BACKGROUND_IDS.includes(data?.background as BgChoice)
        ? (data!.background as BgChoice)
        : DEFAULT_SETTINGS.background,
      weatherEffects:
        typeof data?.weatherEffects === 'boolean' ? data.weatherEffects : DEFAULT_SETTINGS.weatherEffects,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

// ───────────── 저장소(useSyncExternalStore 용) ─────────────
const listeners = new Set<() => void>()

function readRaw(): string | null {
  try {
    return localStorage.getItem(HOME_SETTINGS_KEY)
  } catch {
    return null // 사생활 보호 모드 등 localStorage 를 못 쓰는 환경
  }
}

function notify() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // 다른 탭에서 설정을 바꿔도 따라가게 한다.
  const onStorage = (e: StorageEvent) => {
    if (e.key === HOME_SETTINGS_KEY || e.key === null) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

// 서버(미리 만든 HTML)에서는 저장값을 모르므로 기본값으로 시작하고, 브라우저에서 실제 값으로 바뀐다.
const getServerSnapshot = () => null

export function useHomeSettings(): [HomeSettings, (patch: Partial<HomeSettings>) => void] {
  const raw = useSyncExternalStore(subscribe, readRaw, getServerSnapshot)
  const settings = useMemo(() => parseSettings(raw), [raw])

  const update = useCallback((patch: Partial<HomeSettings>) => {
    const next = { ...parseSettings(readRaw()), ...patch }
    try {
      localStorage.setItem(HOME_SETTINGS_KEY, JSON.stringify(next))
    } catch {
      // 저장이 안 되는 환경에서는 이번 방문 동안만 적용되지 않고 조용히 넘어간다.
    }
    notify()
  }, [])

  return [settings, update]
}
