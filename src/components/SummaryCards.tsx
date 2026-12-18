import type { CardState } from '@/components/SummaryProvider'
import { services } from '@/data/services'
import {
  formatDay,
  formatWon,
  type CarSummary,
  type LedgerSummary,
  type NotesSummary,
} from '@/lib/summary'

const urlOf = (id: string) => services.find((s) => s.id === id)?.url ?? '/'

const labelClass = 'text-sm text-slate-600 dark:text-white/70'

// 카드 한 장. 누르면 해당 앱으로 이동(같은 화면에서 열려 홈 화면 앱에서도 새 탭이 안 생긴다).
function Card({
  href,
  icon,
  title,
  delayMs,
  children,
}: {
  href: string
  icon: string
  title: string
  delayMs: number
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      aria-label={`${title} 열기`}
      style={{ animationDelay: `${delayMs}ms` }}
      className="glass anim-rise group flex min-w-0 touch-manipulation flex-col gap-3 rounded-3xl px-5 py-4 text-slate-900 outline-none transition-transform duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-sky-500 active:scale-[0.98] md:flex-1 dark:text-white"
    >
      <div className="flex items-center gap-2">
        <span className="text-xl leading-none" aria-hidden="true">
          {icon}
        </span>
        <h3 className="flex-1 text-base font-semibold">{title}</h3>
        <span className="text-slate-400 dark:text-white/40" aria-hidden="true">
          ›
        </span>
      </div>
      {children}
    </a>
  )
}

function Skeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-2.5">
      <div className="h-4 w-3/4 rounded bg-slate-900/10 dark:bg-white/15" />
      <div className="h-4 w-1/2 rounded bg-slate-900/10 dark:bg-white/15" />
      <div className="h-4 w-2/3 rounded bg-slate-900/10 dark:bg-white/15" />
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className={labelClass}>{label}</dt>
      <dd className="text-base font-semibold tabular-nums">{value}</dd>
    </div>
  )
}

// 상태(불러오는 중 / 실패 / 성공)에 따라 카드 안쪽을 그린다. 실패한 카드만 안내 문구를 보여주고 나머지는 영향이 없다.
function Body<T extends { empty: boolean }>({
  state,
  emptyText = '아직 기록이 없어요',
  children,
}: {
  state: CardState<T>
  emptyText?: string
  children: (data: T) => React.ReactNode
}) {
  if (state.status === 'loading') return <Skeleton />
  if (state.status === 'error') return <p className={labelClass}>불러오지 못했어요</p>
  if (state.data.empty) return <p className={labelClass}>{emptyText}</p>
  return <>{children(state.data)}</>
}

export default function SummaryCards({
  today,
  ledger,
  car,
  notes,
}: {
  today: string
  ledger: CardState<LedgerSummary>
  car: CardState<CarSummary>
  notes: CardState<NotesSummary>
}) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-stretch">
      <Card href={urlOf('ledger')} icon="💰" title="가계부" delayMs={0}>
        <Body state={ledger}>
          {(d) => (
            <dl className="flex flex-col gap-2">
              <Row label="이번 달 지출" value={formatWon(d.monthExpense)} />
              <Row label="이번 달 수입" value={formatWon(d.monthIncome)} />
              <Row label="오늘 지출" value={formatWon(d.todayExpense)} />
            </dl>
          )}
        </Body>
      </Card>

      <Card href={urlOf('ev5')} icon="🚗" title="차계부" delayMs={80}>
        <Body state={car}>
          {(d) => (
            <dl className="flex flex-col gap-2">
              <Row label="이번 달 충전 비용" value={formatWon(d.monthChargeCost)} />
              <Row label="이번 달 충전 횟수" value={`${d.monthChargeCount}회`} />
              <Row label="마지막 충전" value={d.lastChargeDate ? formatDay(d.lastChargeDate, today) : '-'} />
              {d.monthOtherCost > 0 && <Row label="정비·기타 비용" value={formatWon(d.monthOtherCost)} />}
            </dl>
          )}
        </Body>
      </Card>

      <Card href={urlOf('notes')} icon="📝" title="노트" delayMs={160}>
        <Body state={notes} emptyText="오늘은 일정이 없어요">
          {(d) => (
            <div className="flex flex-col gap-2.5">
              {d.eventsFailed && <p className={labelClass}>일정을 불러오지 못했어요</p>}
              {d.eventCount > 0 && (
                <div className="flex flex-col gap-1.5">
                  <p className={labelClass}>
                    오늘 일정{' '}
                    <span className="text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                      {d.eventCount}개
                    </span>
                  </p>
                  <ul className="flex flex-col gap-1">
                    {d.events.map((event, i) => (
                      <li key={i} className="flex gap-2 text-sm">
                        <span className="w-12 shrink-0 tabular-nums text-slate-500 dark:text-white/60">{event.time}</span>
                        <span className="min-w-0 truncate">{event.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {d.todosFailed && <p className={labelClass}>할 일을 불러오지 못했어요</p>}
              {d.todoCount > 0 && (
                <p className={labelClass}>
                  마감 지난·오늘 할 일{' '}
                  <span className="text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                    {d.todoCount}개
                  </span>
                </p>
              )}
            </div>
          )}
        </Body>
      </Card>
    </div>
  )
}
