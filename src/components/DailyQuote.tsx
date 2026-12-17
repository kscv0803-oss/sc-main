'use client'

import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/components/WeatherEffects'
import { QUOTES, quoteIndexFor } from '@/data/quotes'
import { useHomeSettings } from '@/lib/homeSettings'
import { dayNumberOf, useTodayKey } from '@/lib/today'

const FADE_MS = 280

// 오늘의 한 줄: 날짜로 문장을 골라서 같은 날은 같은 문장이 나오고, 누르면 다른 문장으로 바뀐다.
export default function DailyQuote() {
  const [settings] = useHomeSettings()
  const todayKey = useTodayKey()
  const reduced = usePrefersReducedMotion()
  // 누른 횟수는 그날 안에서만 유효하다(날짜가 바뀌면 처음 문장으로 돌아간다).
  const [picked, setPicked] = useState<{ day: string; shift: number }>({ day: '', shift: 0 })
  const [fading, setFading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  if (!settings.quoteVisible) return null

  const shift = todayKey && picked.day === todayKey ? picked.shift : 0
  const quote = QUOTES[quoteIndexFor(todayKey ? dayNumberOf(todayKey) : 0, shift)]

  const next = () => {
    if (!todayKey || fading) return
    const advance = () => setPicked({ day: todayKey, shift: shift + 1 })
    if (reduced) {
      advance()
      return
    }
    setFading(true) // 먼저 사라지고 → 문장을 바꾼 뒤 → 다시 나타난다
    timer.current = setTimeout(() => {
      advance()
      setFading(false)
    }, FADE_MS)
  }

  return (
    <button
      type="button"
      onClick={next}
      aria-label="오늘의 한 줄, 누르면 다른 문장으로 바뀌어요"
      // 날짜를 알기 전(미리 만든 화면)에는 자리만 잡고 보이지 않게 한다.
      className={`mx-auto -mt-2 block w-full max-w-sm touch-manipulation rounded-2xl px-2 py-1 text-center outline-none transition-opacity duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-sky-500 ${
        todayKey ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <span
        className={`block transition-opacity ease-in-out ${fading ? 'opacity-0' : 'opacity-100'}`}
        style={{ transitionDuration: `${FADE_MS}ms` }}
      >
        <span className="block text-[17px] italic leading-snug text-slate-800 md:text-xl dark:text-white/90">
          “{quote.en}”
        </span>
        {settings.quoteTranslation && (
          <span className="mt-1 block text-sm leading-snug text-slate-500 md:text-base dark:text-white/60">
            {quote.ko}
          </span>
        )}
        {quote.source && (
          <span className="mt-1 block text-xs text-slate-400 dark:text-white/45">— {quote.source}</span>
        )}
      </span>
    </button>
  )
}
