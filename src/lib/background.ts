// 홈 화면 배경: 시간대에 따라 바뀌는 "자동" + 그라데이션 프리셋 6개.
// 색을 정하는 코드는 installBackground() 한 곳에만 있고, 이 함수를 그대로 첫 화면 전에 실행되는
// 스크립트로도 쓴다(그래서 색이 처음에 잠깐 다르게 보였다가 바뀌는 깜빡임이 없다).

// 홈 꾸미기 설정을 저장하는 localStorage 키(서버/브라우저 양쪽에서 쓰므로 이 파일에 둔다)
export const HOME_SETTINGS_KEY = 'sc-home-settings'

export type BgChoice = 'auto' | 'sky' | 'sunset' | 'forest' | 'lavender' | 'ocean' | 'night'
export type PhaseId = 'morning' | 'day' | 'evening' | 'night'

export interface BgPalette {
  /** 위 → 가운데 → 아래 그라데이션 색 */
  stops: [string, string, string]
  /** 흐린 빛 번짐 3개 색 */
  orbs: [string, string, string]
}

export interface BgPreset extends BgPalette {
  id: Exclude<BgChoice, 'auto'>
  name: string
}

// 아침 5~10시 / 낮 10~17시 / 저녁 17~20시 / 밤 20~5시
export const PHASES: Record<PhaseId, BgPalette> = {
  morning: { stops: ['#cfe9ff', '#ffe3d3', '#ffcdb5'], orbs: ['#ffc2a0', '#9fd4ff', '#ffd9a8'] }, // 연한 하늘색 ~ 복숭아
  day: { stops: ['#a8d3ff', '#c8d8ff', '#e2d3ff'], orbs: ['#ffb0dc', '#6ec0ff', '#b19cff'] }, // 밝은 파랑 ~ 연보라
  evening: { stops: ['#ffb07a', '#ff8fb2', '#a98ce6'], orbs: ['#ffd27a', '#ff7aa8', '#8f6bff'] }, // 노을 주황 ~ 분홍 ~ 보라
  night: { stops: ['#14205a', '#232a78', '#3d2a85'], orbs: ['#7850ff', '#286eff', '#be46ff'] }, // 짙은 남색 ~ 보라
}

export const PRESETS: BgPreset[] = [
  { id: 'sky', name: '하늘', stops: ['#8ec9ff', '#b6dcff', '#e6f3ff'], orbs: ['#ffffff', '#5fb4ff', '#c6e2ff'] },
  { id: 'sunset', name: '노을', stops: ['#ff9a62', '#ff6f91', '#8a4fd8'], orbs: ['#ffd27a', '#ff5f8f', '#6f4bd6'] },
  { id: 'forest', name: '숲', stops: ['#c4ebb8', '#7fc8a2', '#2f7d6b'], orbs: ['#e6f7a8', '#4fbf8f', '#1f6b5c'] },
  { id: 'lavender', name: '라벤더', stops: ['#ece0ff', '#d0bdf7', '#a98fe3'], orbs: ['#ffc7ea', '#b69cff', '#8a6fe0'] },
  { id: 'ocean', name: '바다', stops: ['#8fe0ff', '#3aa7e8', '#1b5fb4'], orbs: ['#c4f1ff', '#2f8fe0', '#143f94'] },
  { id: 'night', name: '밤하늘', stops: ['#0b1236', '#1a1f5e', '#35206b'], orbs: ['#5a3cff', '#1e5cff', '#a03cff'] },
]

export interface BackgroundController {
  /** 저장된 설정을 다시 읽어 지금 시각·테마 기준으로 배경과 글자색을 적용한다. */
  refresh: () => void
}

declare global {
  interface Window {
    scBackground?: BackgroundController
  }
}

interface InstallData {
  key: string
  phases: Record<PhaseId, BgPalette>
  presets: BgPreset[]
}

// ⚠️ 이 함수는 문자열로 바꿔 <script> 에 그대로 넣는다. 바깥 변수를 쓰면 안 되고(전달받은 data 만),
// 스프레드·구조분해 같은 문법도 피한다.
function installBackground(data: InstallData) {
  const root = document.documentElement
  // 첫 화면에서는 색이 '기본값 → 내 배경'으로 천천히 바뀌어 보이지 않도록 전환을 끈다(Backdrop 이 첫 프레임 뒤에 해제).
  root.classList.add('bg-init')

  function parse(hex: string) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
  }
  function toHex(rgb: number[]) {
    let out = '#'
    for (let i = 0; i < 3; i++) out += ('0' + Math.round(rgb[i]).toString(16)).slice(-2)
    return out
  }
  // 색을 검정 쪽으로 amount(0~1)만큼 섞는다 → "같은 색을 더 어둡게"
  function darken(hex: string, amount: number) {
    const rgb = parse(hex)
    const target = [2, 3, 12]
    return toHex([
      rgb[0] + (target[0] - rgb[0]) * amount,
      rgb[1] + (target[1] - rgb[1]) * amount,
      rgb[2] + (target[2] - rgb[2]) * amount,
    ])
  }
  // 사람 눈에 느껴지는 밝기(0 어두움 ~ 1 밝음)
  function luminance(hex: string) {
    const rgb = parse(hex)
    const lin: number[] = []
    for (let i = 0; i < 3; i++) {
      const v = rgb[i] / 255
      lin.push(v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))
    }
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
  }
  function rgba(hex: string, alpha: number) {
    const rgb = parse(hex)
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + alpha + ')'
  }

  function phaseOf(hour: number): PhaseId {
    if (hour >= 5 && hour < 10) return 'morning'
    if (hour >= 10 && hour < 17) return 'day'
    if (hour >= 17 && hour < 20) return 'evening'
    return 'night'
  }

  function pick(choice: string): BgPalette {
    for (let i = 0; i < data.presets.length; i++) {
      if (data.presets[i].id === choice) return data.presets[i]
    }
    return data.phases[phaseOf(new Date().getHours())]
  }

  function readChoice(): string {
    try {
      const saved = JSON.parse(localStorage.getItem(data.key) || 'null')
      return saved && typeof saved.background === 'string' ? saved.background : 'auto'
    } catch {
      return 'auto'
    }
  }

  function apply(choice: string) {
    const isDarkTheme = root.classList.contains('dark')
    const palette = pick(choice)
    const stops: string[] = []
    for (let i = 0; i < 3; i++) stops.push(isDarkTheme ? darken(palette.stops[i], 0.35) : palette.stops[i])

    // 글자는 화면 위쪽·가운데에 많으니 위쪽 색에 더 무게를 둔 밝기로 판단한다.
    const brightness = luminance(stops[0]) * 0.4 + luminance(stops[1]) * 0.35 + luminance(stops[2]) * 0.25
    const darkTone = isDarkTheme || brightness < 0.3

    for (let i = 0; i < 3; i++) {
      root.style.setProperty('--c' + (i + 1), stops[i])
      const orb = isDarkTheme ? darken(palette.orbs[i], 0.35) : palette.orbs[i]
      root.style.setProperty('--o' + (i + 1), rgba(orb, darkTone ? 0.35 : 0.55))
    }
    root.classList.toggle('tone-dark', darkTone)

    // 홈 화면 앱의 상태 표시줄 색도 배경 맨 위 색에 맞춘다.
    const metas = document.querySelectorAll('meta[name="theme-color"]')
    for (let i = 0; i < metas.length; i++) metas[i].setAttribute('content', stops[0])
  }

  const controller: BackgroundController = {
    refresh() {
      apply(readChoice())
    },
  }
  window.scBackground = controller
  controller.refresh()
}

/** 첫 화면을 그리기 전에 실행할 스크립트 문자열 */
export function backgroundInitScript(): string {
  const data: InstallData = { key: HOME_SETTINGS_KEY, phases: PHASES, presets: PRESETS }
  return `(${installBackground.toString()})(${JSON.stringify(data)});`
}
