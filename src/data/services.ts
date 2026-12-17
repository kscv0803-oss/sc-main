export interface Service {
  id: string
  /** 접근성용 전체 이름(스크린 리더가 읽는 이름) */
  name: string
  /** 아이콘 아래에 작게 보이는 이름 */
  label: string
  icon: string
  url: string
  /** 아이콘 배경 그라데이션 [위쪽 색, 아래쪽 색] */
  gradient: [string, string]
}

// 새 서비스를 추가하려면 이 배열에 객체 하나만 추가하면 됩니다.
// (홈 화면 아이콘 격자에 자동으로 나타납니다.)
export const services: Service[] = [
  {
    id: 'ev5',
    name: 'EV5 차계부',
    label: '차계부',
    icon: '🚗',
    url: 'https://ev5-carnote.vercel.app',
    gradient: ['#ffb44d', '#ff6b35'],
  },
  {
    id: 'notes',
    name: '노트',
    label: '노트',
    icon: '📝',
    url: 'https://sc-notebook.vercel.app',
    gradient: ['#5fe38a', '#13b26a'],
  },
  {
    id: 'ledger',
    name: '가계부',
    label: '가계부',
    icon: '💰',
    url: 'https://ledger-b2qi.vercel.app',
    gradient: ['#62b8ff', '#2f6bff'],
  },
]

// 화면 맨 아래 독(Dock)에 놓을 앱의 id를 순서대로 적습니다.
const DOCK_IDS = ['ledger', 'ev5', 'notes']

export const dockServices: Service[] = DOCK_IDS.flatMap((id) => {
  const service = services.find((s) => s.id === id)
  return service ? [service] : []
})
