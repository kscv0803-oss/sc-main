'use client'

import { useEffect, useState } from 'react'

const TICKS = Array.from({ length: 60 }, (_, i) => i)
const NUMERALS = Array.from({ length: 12 }, (_, i) => i + 1)

// 지금 시각을 "각 바늘이 한 바퀴 도는 주기 안에서 몇 초째인지"로 바꾼다.
// 이 값을 음수 animation-delay 로 주면 바늘이 처음부터 정확한 위치에서 출발한다.
function handOffsets(now: Date) {
  const s = now.getSeconds() + now.getMilliseconds() / 1000
  const m = now.getMinutes()
  const h = now.getHours() % 12
  return {
    second: s,
    minute: m * 60 + s,
    hour: h * 3600 + m * 60 + s,
  }
}

// 유리 느낌 시계판 + 시침·분침·초침.
// 바늘은 CSS 애니메이션(transform 만 움직임)이라 자바스크립트가 매 프레임 일하지 않아 배터리를 아낀다.
// 앱이 백그라운드에 있다 돌아오면 정확한 시각으로 다시 맞춘다.
export default function AnalogClock() {
  const [anchor, setAnchor] = useState<Date | null>(null)

  useEffect(() => {
    queueMicrotask(() => setAnchor(new Date()))
    const onVisible = () => {
      if (document.visibilityState === 'visible') setAnchor(new Date())
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  const offsets = handOffsets(anchor ?? new Date(0))
  const delay = (seconds: number) => ({ animationDelay: `${-seconds}s` })

  return (
    <div
      role="img"
      aria-label="아날로그 시계"
      className="glass mx-auto flex h-[216px] w-[216px] items-center justify-center rounded-full text-slate-900 md:h-[264px] md:w-[264px] dark:text-white"
    >
      <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
        {/* 눈금: 5분마다 굵고 길게 */}
        {TICKS.map((i) => {
          const major = i % 5 === 0
          return (
            <line
              key={i}
              x1="100"
              y1={major ? 12 : 14}
              x2="100"
              y2={major ? 22 : 18}
              stroke="currentColor"
              strokeWidth={major ? 2.6 : 1}
              strokeLinecap="round"
              opacity={major ? 0.85 : 0.35}
              transform={`rotate(${i * 6} 100 100)`}
            />
          )
        })}
        {NUMERALS.map((n) => {
          const angle = (n * 30 * Math.PI) / 180
          return (
            <text
              key={n}
              x={100 + Math.sin(angle) * 68}
              y={100 - Math.cos(angle) * 68}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="15"
              fontWeight="300"
              fill="currentColor"
              opacity="0.8"
            >
              {n}
            </text>
          )
        })}

        {/* 시침·분침·초침: 지금 시각에서 출발해 한 바퀴를 연속으로 돈다 */}
        <g className="hand hand-hour" style={delay(offsets.hour)}>
          <line x1="100" y1="108" x2="100" y2="58" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
        </g>
        <g className="hand hand-minute" style={delay(offsets.minute)}>
          <line x1="100" y1="110" x2="100" y2="34" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
        </g>
        <g className="hand hand-second" style={delay(offsets.second)}>
          <line x1="100" y1="118" x2="100" y2="26" stroke="#ff6b35" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <circle cx="100" cy="100" r="5" fill="#ff6b35" />
        <circle cx="100" cy="100" r="2" fill="#fff" opacity="0.9" />
      </svg>
    </div>
  )
}
