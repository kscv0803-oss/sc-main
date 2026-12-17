'use client'

import { useEffect, useState } from 'react'
import AnalogClock from '@/components/AnalogClock'
import CalendarClock from '@/components/CalendarClock'
import { useHomeSettings } from '@/lib/homeSettings'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

const pad = (n: number) => String(n).padStart(2, '0')

function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 11) return '좋은 아침이에요 ☀️'
  if (hour >= 11 && hour < 17) return '오늘도 힘내요 💪'
  if (hour >= 17 && hour < 21) return '좋은 저녁이에요 🌙'
  return '푹 쉬세요 🌌'
}

// 시계(숫자 / 아날로그 / 달력 중 설정에서 고른 모양) + 날짜 + 시간대별 인사말. 1분마다 갱신한다.
export default function Clock() {
  const [settings] = useHomeSettings()
  const style = settings.clockStyle
  // 이 페이지는 정적으로 미리 렌더링되므로, 서버에서 만든 시각이 굳어 보이지
  // 않게 마운트된 뒤 방문자의 기기 시각으로 계산한다. 마운트 전에는 같은 크기의
  // 투명한 자리만 잡아서 화면이 밀리지 않게 한다.
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const tick = () => {
      if (cancelled) return
      setNow(new Date())
      // 다음 '분'이 바뀌는 순간에 맞춰 갱신
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50)
    }
    // setState를 콜백 안에서 호출해 effect 본문에서 곧바로 부르지 않게 한다
    // (react-hooks/set-state-in-effect).
    queueMicrotask(tick)

    // 홈 화면 앱이 백그라운드에 있다 돌아왔을 때 바로 최신 시각으로 맞춘다.
    const onVisible = () => {
      if (document.visibilityState === 'visible') setNow(new Date())
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const ready = now !== null
  const time = now ? `${pad(now.getHours())}:${pad(now.getMinutes())}` : '00:00'
  const date = now
    ? `${now.getMonth() + 1}월 ${now.getDate()}일 ${WEEKDAYS[now.getDay()]}요일`
    : '0월 0일 월요일'
  const greeting = now ? getGreeting(now.getHours()) : '좋은 아침이에요'

  return (
    <section
      aria-label="현재 시각"
      className={`text-center text-slate-900 transition-opacity duration-500 dark:text-white ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      {style === 'digital' && (
        <p className="text-[92px] font-light leading-none tracking-tight tabular-nums md:text-[128px]">
          {time}
        </p>
      )}
      {style === 'analog' && <AnalogClock />}
      {style === 'calendar' && <CalendarClock now={now} />}

      {/* 달력 모양은 카드 안에 날짜가 이미 있으니 날짜 줄을 따로 두지 않는다 */}
      {style !== 'calendar' && (
        <p className="mt-4 text-[19px] font-semibold text-slate-700 dark:text-white/80 md:mt-5 md:text-[23px]">
          {date}
        </p>
      )}
      <p
        className={`text-[17px] text-slate-600 dark:text-white/70 md:text-xl ${
          style === 'calendar' ? 'mt-4 md:mt-5' : 'mt-2.5 md:mt-3'
        }`}
      >
        {greeting}
      </p>
    </section>
  )
}
