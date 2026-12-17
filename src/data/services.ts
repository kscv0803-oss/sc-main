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
  /**
   * 아이콘 오른쪽 위 빨간 숫자 배지(0 이하이면 안 보임, 99 를 넘으면 99+).
   * 나중에 "내 데이터 요약"의 노트 '오늘 남은 할 일' 개수 등을 여기에 연결한다.
   */
  badge?: number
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
    badge: 0,
  },
  {
    id: 'notes',
    name: '노트',
    label: '노트',
    icon: '📝',
    url: 'https://sc-notebook.vercel.app',
    gradient: ['#5fe38a', '#13b26a'],
    badge: 0,
  },
  {
    id: 'ledger',
    name: '가계부',
    label: '가계부',
    icon: '💰',
    url: 'https://ledger-b2qi.vercel.app',
    gradient: ['#62b8ff', '#2f6bff'],
    badge: 0,
  },
]
