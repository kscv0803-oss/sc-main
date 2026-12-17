'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { useAuth } from '@/components/AuthProvider'
import { useHomeSettings } from '@/lib/homeSettings'
import { getAnonSupabase } from '@/lib/supabase'
import {
  fetchCarSummary,
  fetchLedgerSummary,
  fetchNotesSummary,
  seoulToday,
  type CarSummary,
  type LedgerSummary,
  type NotesSummary,
} from '@/lib/summary'

export type CardState<T> = { status: 'loading' } | { status: 'error' } | { status: 'ok'; data: T }

const REFRESH_INTERVAL_MS = 10 * 60 * 1000
const REQUEST_DEADLINE_MS = 10_000

// 응답이 영영 안 오는 경우를 대비해 10초가 지나면 실패로 처리한다.
function withDeadline<T>(promise: PromiseLike<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), REQUEST_DEADLINE_MS)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

// 카드 하나의 데이터를 각자 따로 불러온다. 하나가 실패해도 나머지는 그대로 보인다.
// 새로고침이 실패하면 이미 받아둔 값은 유지하고, 처음부터 실패한 경우만 error 로 둔다.
// enabled 가 false(로그아웃 등)이면 아무것도 요청하지 않고, 이전 사용자의 값도 남기지 않는다.
function useCardData<T>(
  client: SupabaseClient | null,
  enabled: boolean,
  fetcher: (client: SupabaseClient, today: string) => Promise<T>,
): CardState<T> {
  const [state, setState] = useState<CardState<T>>({ status: 'loading' })

  useEffect(() => {
    if (!client || !enabled) return
    let cancelled = false
    let lastLoaded = 0

    const load = async () => {
      try {
        const data = await withDeadline(fetcher(client, seoulToday()))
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
    // 앱을 다시 열었을 때(예: 홈 화면 앱으로 돌아옴) 오래됐으면 바로 새로 불러온다.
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
      setState({ status: 'loading' })
    }
  }, [client, enabled, fetcher])

  return state
}

interface SummaryValue {
  ledger: CardState<LedgerSummary>
  car: CardState<CarSummary>
  notes: CardState<NotesSummary>
  /** 앱 아이콘 배지에 더할 숫자(서비스 id → 개수). 로그인 전이거나 아직 못 받았으면 비어 있다. */
  badges: Record<string, number>
}

const EMPTY: SummaryValue = {
  ledger: { status: 'loading' },
  car: { status: 'loading' },
  notes: { status: 'loading' },
  badges: {},
}

const SummaryContext = createContext<SummaryValue>(EMPTY)

export function useSummary(): SummaryValue {
  return useContext(SummaryContext)
}

// "내 데이터 요약" 카드와 아이콘 배지가 같은 데이터를 함께 쓰도록, 로그인한 뒤 한 번만 불러온다.
// 가계부·노트는 로그인 세션으로, 차계부는 세션 없는 anon 클라이언트로 읽는다(읽기 전용).
export default function SummaryProvider({ children }: { children: React.ReactNode }) {
  const { status, supabase } = useAuth()
  const [settings] = useHomeSettings()
  const anon = useMemo(() => getAnonSupabase(), [])

  const signedIn = status === 'in'
  const cardsOn = signedIn && settings.summaryVisible
  // 노트는 카드를 숨겨도 배지에 쓰므로, 배지가 켜져 있으면 계속 불러온다.
  const notesOn = signedIn && (settings.summaryVisible || settings.badgesVisible)

  const ledger = useCardData(supabase, cardsOn, fetchLedgerSummary)
  const car = useCardData(anon, cardsOn, fetchCarSummary)
  const notes = useCardData(supabase, notesOn, fetchNotesSummary)

  const value = useMemo<SummaryValue>(() => {
    // 노트 아이콘 배지 = 오늘 일정 개수 + 마감이 오늘이거나 지난 할 일 개수
    const notesBadge = notesOn && notes.status === 'ok' ? notes.data.eventCount + notes.data.todoCount : 0
    const badges: Record<string, number> = notesBadge > 0 ? { notes: notesBadge } : {}
    return { ledger, car, notes, badges }
  }, [ledger, car, notes, notesOn])

  return <SummaryContext.Provider value={value}>{children}</SummaryContext.Provider>
}
