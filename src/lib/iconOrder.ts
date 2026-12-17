import type { Service } from '@/data/services'

// 저장된 순서(id 목록)를 앱 목록에 적용한다.
// - 저장된 id 중 지금 없는 앱은 건너뛰고(앱을 지운 경우),
// - 저장 뒤에 새로 추가된 앱은 기본 순서대로 맨 뒤에 붙인다.
export function orderServices(list: Service[], savedOrder: string[]): Service[] {
  const byId = new Map(list.map((service) => [service.id, service]))
  const result: Service[] = []
  for (const id of savedOrder) {
    const service = byId.get(id)
    if (service) {
      result.push(service)
      byId.delete(id) // 같은 id 가 두 번 들어 있어도 한 번만
    }
  }
  for (const service of list) {
    if (byId.has(service.id)) result.push(service)
  }
  return result
}

/** 배지에 보여줄 글자. 0 이하·숫자가 아닌 값이면 null(배지 없음), 99 를 넘으면 "99+" */
export function badgeLabel(count: number | undefined): string | null {
  if (typeof count !== 'number' || !Number.isFinite(count)) return null
  const n = Math.floor(count)
  if (n <= 0) return null
  return n > 99 ? '99+' : String(n)
}
