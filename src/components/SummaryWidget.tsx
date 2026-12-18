'use client'

import { useAuth } from '@/components/AuthProvider'
import SummaryCards from '@/components/SummaryCards'
import { useSummary } from '@/components/SummaryProvider'
import { useHomeSettings } from '@/lib/homeSettings'
import { isSupabaseConfigured, supabaseConfigProblem } from '@/lib/supabase'
import { seoulToday } from '@/lib/summary'

// 앱 아이콘 아래 "내 데이터 요약" 영역. 로그인 전에는 로그인 안내, 로그인 후에는 카드 3장.
export default function SummaryWidget() {
  const { status, supabase, openLogin } = useAuth()
  const { ledger, car, notes } = useSummary()
  const [settings] = useHomeSettings()

  // 설정판에서 끄면 로그인 안내까지 모두 숨긴다.
  if (!settings.summaryVisible) return null

  // Supabase 환경변수가 없으면 이 영역만 없애고 나머지 화면은 그대로 둔다.
  if (!isSupabaseConfigured) return null

  // 값은 있는데 잘못된 경우(예: 키 대신 ••• 를 붙여넣음)는 조용히 숨기지 않고 알려준다. 자세한 내용은 콘솔(console.error)에 있다.
  if (supabaseConfigProblem) {
    return (
      <section
        aria-label="내 데이터 요약"
        className="glass flex flex-col items-center gap-1 rounded-3xl px-5 py-5 text-center text-slate-900 dark:text-white"
      >
        <p className="text-base font-medium">로그인 설정에 문제가 있어요</p>
        <p className="text-sm text-slate-600 dark:text-white/70">사이트 관리자가 확인해야 해요.</p>
      </section>
    )
  }

  if (!supabase) return null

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
      <SummaryCards today={seoulToday()} ledger={ledger} car={car} notes={notes} />
    </section>
  )
}
