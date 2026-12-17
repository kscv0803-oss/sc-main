const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']
const pad = (n: number) => String(n).padStart(2, '0')

// 달력 한 장 같은 시계: 위에 "12월", 가운데 큰 날짜 숫자, 아래에 요일과 작은 현재 시각.
export default function CalendarClock({ now }: { now: Date | null }) {
  const month = now ? `${now.getMonth() + 1}월` : '0월'
  const day = now ? now.getDate() : 0
  const weekday = now ? `${WEEKDAYS[now.getDay()]}요일` : '월요일'
  const time = now ? `${pad(now.getHours())}:${pad(now.getMinutes())}` : '00:00'

  return (
    <div className="glass mx-auto flex w-[200px] flex-col items-center rounded-[28px] px-6 pb-4 pt-4 text-slate-900 md:w-[236px] md:pb-5 md:pt-5 dark:text-white">
      <p className="text-[19px] font-semibold tracking-wide text-rose-500 md:text-[22px] dark:text-rose-300">{month}</p>
      <p className="-my-1 text-[96px] font-light leading-[1.05] tabular-nums md:-my-1.5 md:text-[116px]">{day}</p>
      <p className="text-[19px] font-semibold text-slate-700 md:text-[22px] dark:text-white/85">{weekday}</p>
      <p className="mt-1 text-sm tabular-nums text-slate-500 md:text-base dark:text-white/60">{time}</p>
    </div>
  )
}
