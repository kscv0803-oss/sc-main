import {
  gradePm10,
  gradePm25,
  type AirQuality,
  type DailyItem,
  type DustGrade,
  type HourlyItem,
} from '@/lib/weather'

const deg = (n: number) => `${Math.round(n)}°`
const rain = (p: number | null) => (p == null ? '' : `${Math.round(p)}%`)

const cardClass = 'glass rounded-3xl px-4 py-4 text-slate-900 dark:text-white'
const titleClass = 'mb-3 text-sm font-semibold text-slate-600 dark:text-white/70'

function DustCell({ name, value, grade }: { name: string; value: number; grade: DustGrade }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1.5">
      <p className="text-sm text-slate-600 dark:text-white/70">{name}</p>
      <p className="text-3xl font-light leading-none tabular-nums">
        {Math.round(value)}
        <span className="ml-1 text-xs text-slate-500 dark:text-white/60">㎍/㎥</span>
      </p>
      <span
        className="mt-0.5 rounded-full px-3 py-0.5 text-sm font-semibold text-white"
        style={{ backgroundColor: grade.color }}
      >
        {grade.label}
      </span>
    </div>
  )
}

export function DustCard({ air }: { air: AirQuality }) {
  return (
    <section aria-label="미세먼지" className={cardClass}>
      <h3 className={titleClass}>미세먼지</h3>
      <div className="flex items-start">
        <DustCell name="미세먼지 PM10" value={air.pm10} grade={gradePm10(air.pm10)} />
        <DustCell name="초미세먼지 PM2.5" value={air.pm25} grade={gradePm25(air.pm25)} />
      </div>
    </section>
  )
}

export function HourlyCard({ items }: { items: HourlyItem[] }) {
  return (
    <section aria-label="시간별 날씨" className={cardClass}>
      <h3 className={titleClass}>시간별 날씨</h3>
      <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
        {items.map((item, i) => (
          <li
            key={i}
            className="flex w-[54px] shrink-0 flex-col items-center gap-1.5 text-sm tabular-nums"
          >
            <span className="text-slate-600 dark:text-white/70">{item.label}</span>
            <span className="text-2xl leading-none" aria-hidden="true">
              {item.icon}
            </span>
            <span className="font-medium">{deg(item.temperature)}</span>
            <span className="h-4 text-xs text-sky-600 dark:text-sky-300">
              {item.rainProbability ? `💧${rain(item.rainProbability)}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function WeeklyCard({ items }: { items: DailyItem[] }) {
  // 막대는 이번 주 전체 최저~최고 범위 안에서의 위치로 그린다.
  const weekMin = Math.min(...items.map((d) => d.min))
  const weekMax = Math.max(...items.map((d) => d.max))
  const span = Math.max(weekMax - weekMin, 1)

  return (
    <section aria-label="주간 날씨" className={cardClass}>
      <h3 className={titleClass}>주간 날씨</h3>
      <ul className="flex flex-col gap-2.5">
        {items.map((day, i) => {
          const left = ((day.min - weekMin) / span) * 100
          const width = Math.max(((day.max - day.min) / span) * 100, 6)
          return (
            <li key={i} className="flex items-center gap-1.5 text-sm tabular-nums">
              <span className="w-9 shrink-0 font-medium">{day.label}</span>
              <span className="w-7 shrink-0 text-center text-xl leading-none" aria-hidden="true">
                {day.icon}
              </span>
              <span className="w-[3.25rem] shrink-0 whitespace-nowrap text-xs text-sky-600 dark:text-sky-300">
                {day.rainProbability ? `💧${rain(day.rainProbability)}` : ''}
              </span>
              <span className="w-8 shrink-0 text-right text-slate-500 dark:text-white/60">
                {deg(day.min)}
              </span>
              <span className="relative h-1.5 flex-1 rounded-full bg-slate-900/10 dark:bg-white/15">
                <span
                  className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-400 to-orange-400"
                  style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }}
                />
              </span>
              <span className="w-8 shrink-0 font-medium">{deg(day.max)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
