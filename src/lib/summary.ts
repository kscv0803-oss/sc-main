// "내 데이터 요약" 위젯용 데이터 읽기. 이 파일은 select(읽기)만 한다.
// insert / update / delete / upsert / rpc 는 절대 쓰지 않는다.
import type { SupabaseClient } from '@supabase/supabase-js'

// ───────────────────────── 날짜 (한국 시간 기준) ─────────────────────────

/** 한국 시간 기준 오늘 "YYYY-MM-DD" */
export function seoulToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

/** 그 날짜가 속한 달의 1일과 다음 달 1일 (date >= start AND date < next) */
export function monthRangeOf(today: string): { start: string; next: string } {
  const [y, m] = today.split('-').map(Number)
  const pad = (n: number) => String(n).padStart(2, '0')
  const nextY = m === 12 ? y + 1 : y
  const nextM = m === 12 ? 1 : m + 1
  return { start: `${y}-${pad(m)}-01`, next: `${nextY}-${pad(nextM)}-01` }
}

/** 1234567 → "1,234,567원" */
export const formatWon = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}원`

/** "2025-12-15" → "12월 15일" (올해가 아니면 연도도 붙인다) */
export function formatDay(date: string, today: string): string {
  const [y, m, d] = date.split('-').map(Number)
  const base = `${m}월 ${d}일`
  return String(y) === today.slice(0, 4) ? base : `${y}년 ${base}`
}

// ───────────────────────── 가계부 (ledger_transactions) ─────────────────────────

export interface LedgerSummary {
  monthExpense: number
  monthIncome: number
  todayExpense: number
  /** 이번 달 내역이 하나도 없으면 true → "아직 기록이 없어요" */
  empty: boolean
}

export async function fetchLedgerSummary(supabase: SupabaseClient, today: string): Promise<LedgerSummary> {
  const { start, next } = monthRangeOf(today)
  const PAGE = 1000 // Supabase 는 한 번에 최대 1,000줄만 주므로 나눠서 받는다.
  let monthExpense = 0
  let monthIncome = 0
  let todayExpense = 0
  let count = 0

  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await supabase
      .from('ledger_transactions')
      .select('id, type, amount, occurred_on')
      .gte('occurred_on', start)
      .lt('occurred_on', next)
      .order('id')
      .range(offset, offset + PAGE - 1)
    if (error) throw error

    for (const row of data) {
      const amount = Number(row.amount)
      if (!Number.isFinite(amount)) continue
      if (row.type === 'expense') {
        monthExpense += amount
        if (row.occurred_on === today) todayExpense += amount
      } else if (row.type === 'income') {
        monthIncome += amount
      }
    }
    count += data.length
    if (data.length < PAGE) break
  }

  return { monthExpense, monthIncome, todayExpense, empty: count === 0 }
}

// ───────────────────────── 차계부 (charging_records / maintenance_records / expense_records) ─────────────────────────
// 이 세 테이블은 "세션 없는 anon 클라이언트"로 읽어야 한다(getAnonSupabase).

export interface CarSummary {
  /** 이번 달 충전 비용 합계 */
  monthChargeCost: number
  /** 이번 달 충전 횟수 */
  monthChargeCount: number
  /** 가장 최근 충전 날짜 "YYYY-MM-DD", 기록이 없으면 null */
  lastChargeDate: string | null
  /** 이번 달 정비 + 기타 지출 합계(없으면 0 → 화면에서 숨김) */
  monthOtherCost: number
  /** 충전 기록도 없고 이번 달 정비·기타도 없으면 true → "아직 기록이 없어요" */
  empty: boolean
}

const sumOf = (rows: Record<string, unknown>[], key: string) =>
  rows.reduce((sum, r) => sum + (Number(r[key]) || 0), 0)

export async function fetchCarSummary(supabase: SupabaseClient, today: string): Promise<CarSummary> {
  const { start, next } = monthRangeOf(today)

  // 이번 달 기록은 많아야 수십 건이라 한 번에(최대 1,000줄) 받는 것으로 충분하다.
  const [monthCharges, lastCharge, maintenance, expenses] = await Promise.all([
    supabase.from('charging_records').select('cost').gte('date', start).lt('date', next),
    supabase.from('charging_records').select('date').order('date', { ascending: false }).limit(1),
    supabase.from('maintenance_records').select('cost').gte('date', start).lt('date', next),
    supabase.from('expense_records').select('amount').gte('date', start).lt('date', next),
  ])
  // 충전 기록을 못 읽으면 이 카드는 실패로 본다. 정비·기타는 못 읽어도 그 줄만 빼고 보여준다.
  if (monthCharges.error) throw monthCharges.error
  if (lastCharge.error) throw lastCharge.error

  const monthOtherCost =
    (maintenance.error ? 0 : sumOf(maintenance.data, 'cost')) + (expenses.error ? 0 : sumOf(expenses.data, 'amount'))
  const lastChargeDate = lastCharge.data[0]?.date ? String(lastCharge.data[0].date).slice(0, 10) : null

  return {
    monthChargeCost: sumOf(monthCharges.data, 'cost'),
    monthChargeCount: monthCharges.data.length,
    lastChargeDate,
    monthOtherCost,
    empty: lastChargeDate === null && monthOtherCost === 0,
  }
}

// ───────────────────────── 노트 (events / todos) ─────────────────────────

export interface NotesSummary {
  /** 오늘 일정 개수 */
  eventCount: number
  /** 오늘 일정 중 시간 순 위에서 3개 */
  events: { time: string; title: string }[]
  /** 안 끝난 할 일 중 마감이 오늘이거나 지난 것의 개수 */
  todoCount: number
  /** 오늘 일정도 할 일도 없으면 true → "오늘은 일정이 없어요" */
  empty: boolean
}

/** "YYYY-MM-DD" 의 다음 날 */
export function nextDayOf(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10)
}

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Seoul',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export async function fetchNotesSummary(supabase: SupabaseClient, today: string): Promise<NotesSummary> {
  // 한국은 서머타임이 없어서 +09:00 고정으로 "오늘 0시 ~ 내일 0시" 를 만든다.
  const dayStart = `${today}T00:00:00+09:00`
  const dayEnd = `${nextDayOf(today)}T00:00:00+09:00`

  const [events, todos] = await Promise.all([
    supabase
      .from('events')
      .select('title, starts_at, all_day')
      .gte('starts_at', dayStart)
      .lt('starts_at', dayEnd)
      .order('starts_at', { ascending: true }),
    // 개수만 필요해서 줄 자체는 받지 않는다(HEAD 요청).
    supabase
      .from('todos')
      .select('title', { count: 'exact', head: true })
      .or('done.is.false,done.is.null')
      .lte('due_date', today),
  ])
  // 둘 다 못 읽으면 실패, 하나만 못 읽으면 읽은 쪽만 보여준다.
  if (events.error && todos.error) throw events.error

  const eventRows = events.error ? [] : events.data
  const todoCount = todos.error ? 0 : (todos.count ?? 0)
  return {
    eventCount: eventRows.length,
    events: eventRows.slice(0, 3).map((e) => ({
      time: e.all_day ? '종일' : timeFormat.format(new Date(e.starts_at)),
      title: String(e.title ?? ''),
    })),
    todoCount,
    empty: eventRows.length === 0 && todoCount === 0,
  }
}
