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

// ───────────────────────── 차계부 (charging_records) ─────────────────────────

export interface CarSummary {
  monthCost: number
  /** 가장 최근 충전 날짜 "YYYY-MM-DD", 기록이 없으면 null */
  lastChargeDate: string | null
  empty: boolean
}

export async function fetchCarSummary(supabase: SupabaseClient, today: string): Promise<CarSummary> {
  const { start, next } = monthRangeOf(today)

  const [monthResult, lastResult] = await Promise.all([
    supabase.from('charging_records').select('cost').gte('date', start).lt('date', next),
    supabase.from('charging_records').select('date').order('date', { ascending: false }).limit(1),
  ])
  if (monthResult.error) throw monthResult.error
  if (lastResult.error) throw lastResult.error

  const monthCost = monthResult.data.reduce((sum, r) => sum + (Number(r.cost) || 0), 0)
  const lastChargeDate = lastResult.data[0]?.date ? String(lastResult.data[0].date).slice(0, 10) : null
  return { monthCost, lastChargeDate, empty: lastChargeDate === null }
}

// ───────────────────────── 노트 (todos) ─────────────────────────

export interface TodoSummary {
  /** 오늘 마감인 할 일 중 아직 안 끝난 개수 */
  remaining: number
  /** 그중 위에서 3개의 제목 */
  titles: string[]
  /** 오늘 마감인 할 일이 아예 없으면 true → "아직 기록이 없어요" */
  empty: boolean
}

export async function fetchTodoSummary(supabase: SupabaseClient, today: string): Promise<TodoSummary> {
  const { data, error } = await supabase
    .from('todos')
    .select('title, done')
    .eq('due_date', today)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error

  const open = data.filter((t) => !t.done)
  return {
    remaining: open.length,
    titles: open.slice(0, 3).map((t) => String(t.title)),
    empty: data.length === 0,
  }
}
