'use client'

import { useHomeSettings } from '@/lib/homeSettings'
import { moonPhaseOf, useTodayKey, yearProgressOf } from '@/lib/today'
import { usePolled } from '@/lib/usePolled'
import { fetchSunTimes } from '@/lib/weather'

const cellClass =
  'glass flex min-w-0 shrink-0 grow flex-col justify-center gap-1 rounded-2xl px-3 py-2.5 text-[13px] text-slate-800 dark:text-white/90'

// 오늘의 정보: 일출·일몰(안산), 달 모양(날짜로 계산), 올해 진행률. 작은 유리 카드 3개가 한 줄로 놓이고,
// 폭이 모자라면 옆으로 밀어서 볼 수 있다. 일출·일몰만 인터넷이 필요하며, 못 불러오면 그 카드만 숨긴다.
export default function TodayInfo() {
  const [settings] = useHomeSettings()
  const todayKey = useTodayKey()
  const sun = usePolled(fetchSunTimes)

  if (!settings.infoVisible) return null

  const moon = todayKey ? moonPhaseOf(todayKey) : null
  const year = todayKey ? yearProgressOf(todayKey) : null

  return (
    <section
      aria-label="오늘의 정보"
      // 날짜를 알기 전(미리 만든 화면)에는 자리만 잡고 보이지 않게 한다.
      className={`-mx-6 -my-3 flex gap-2 overflow-x-auto px-6 py-3 transition-opacity duration-500 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        todayKey ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {sun.status !== 'error' && (
        <div className={cellClass}>
          <p className="flex items-baseline gap-1.5 whitespace-nowrap tabular-nums">
            <span aria-hidden="true">🌅</span>
            <span className="text-slate-500 dark:text-white/60">일출</span>
            <span className="font-semibold">{sun.status === 'ok' ? sun.data.sunrise : '--:--'}</span>
          </p>
          <p className="flex items-baseline gap-1.5 whitespace-nowrap tabular-nums">
            <span aria-hidden="true">🌇</span>
            <span className="text-slate-500 dark:text-white/60">일몰</span>
            <span className="font-semibold">{sun.status === 'ok' ? sun.data.sunset : '--:--'}</span>
          </p>
        </div>
      )}

      <div className={`${cellClass} items-center`}>
        <span className="text-2xl leading-none" aria-hidden="true">
          {moon?.emoji ?? '🌗'}
        </span>
        <p className="whitespace-nowrap font-semibold">{moon?.name ?? '달 모양'}</p>
      </div>

      <div className={cellClass}>
        <p className="flex items-baseline gap-1 whitespace-nowrap tabular-nums">
          <span aria-hidden="true">📅</span>
          <span>
            {year?.year ?? 0}년의 <span className="font-semibold">{year?.percent ?? 0}%</span>
          </span>
        </p>
        <div
          role="progressbar"
          aria-label="올해 진행률"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={year?.percent ?? 0}
          className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/15"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-orange-400"
            style={{ width: `${year?.percent ?? 0}%` }}
          />
        </div>
      </div>
    </section>
  )
}
