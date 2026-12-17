'use client'

import { useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { useAuth } from '@/components/AuthProvider'
import SummaryCards, { type CardState } from '@/components/SummaryCards'
import { isSupabaseConfigured } from '@/lib/supabase'
import {
  fetchCarSummary,
  fetchLedgerSummary,
  fetchTodoSummary,
  seoulToday,
  type CarSummary,
  type LedgerSummary,
  type TodoSummary,
} from '@/lib/summary'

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

// 세 카드를 각자 따로 불러온다. 하나가 실패해도 나머지는 그대로 보인다.
// 새로고침이 실패하면 이미 받아둔 값은 유지하고, 처음부터 실패한 경우만 error 로 둔다.
function useCardData<T>(
  supabase: SupabaseClient,
  today: () => string,
  fetcher: (supabase: SupabaseClient, today: string) => Promise<T>,
): CardState<T> {
  const [state, setState] = useState<CardState<T>>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    let lastLoaded = 0

    const load = async () => {
      try {
        const data = await withDeadline(fetcher(supabase, today()))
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
    }
  }, [supabase, today, fetcher])

  return state
}

const getToday = () => seoulToday()

function SummaryData({ supabase }: { supabase: SupabaseClient }) {
  const ledger = useCardData<LedgerSummary>(supabase, getToday, fetchLedgerSummary)
  const car = useCardData<CarSummary>(supabase, getToday, fetchCarSummary)
  const todos = useCardData<TodoSummary>(supabase, getToday, fetchTodoSummary)

  return <SummaryCards today={seoulToday()} ledger={ledger} car={car} todos={todos} />
}

// 시계 아래 "내 데이터 요약" 영역. 로그인 전에는 로그인 안내, 로그인 후에는 카드 3장.
export default function SummaryWidget() {
  const { status, supabase, openLogin } = useAuth()

  // Supabase 환경변수가 없으면 이 영역만 없애고 나머지 화면은 그대로 둔다.
  if (!isSupabaseConfigured || !supabase) return null

  if (status === 'loading') {
    return <div aria-hidden="true" className="glass h-[96px] animate-pulse rounded-3xl" />
  }

  if (status === 'out') {
    return (
      <section
        aria-label="내 데이터 요약"
        className="glass anim-rise flex flex-col items-center gap-3 rounded-3xl px-5 py-5 text-center text-slate-900 dark:text-white"
      >
        <p className="text-base font-medium">로그인하면 내 기록을 한눈에 볼 수 있어요</p>
        <button
          type="button"
          onClick={openLogin}
          className="touch-manipulation rounded-full bg-sky-600 px-6 py-2.5 text-base font-semibold text-white shadow-lg shadow-sky-600/30 transition-transform [-webkit-tap-highlight-color:transparent] active:scale-95"
        >
          로그인
        </button>
      </section>
    )
  }

  // PC 에서는 가운데 좁은 칼럼(max-w-md) 밖으로 넓혀서 카드 3장이 가로 한 줄로 놓이게 한다.
  return (
    <section
      aria-label="내 데이터 요약"
      className="md:relative md:left-1/2 md:w-[min(60rem,calc(100vw-3rem))] md:-translate-x-1/2"
    >
      <SummaryData supabase={supabase} />
    </section>
  )
}
