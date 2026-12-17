'use client'

import { useEffect, useState } from 'react'

const THEME_STORAGE_KEY = 'theme'

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null)

  useEffect(() => {
    // theme-init.js가 hydration 전에 이미 .dark 클래스를 붙여두므로 여기서는
    // 그 값을 그대로 읽어오기만 하면 된다. setState를 콜백 안에서 호출해
    // effect 본문에서 곧바로 부르지 않게 한다(react-hooks/set-state-in-effect).
    queueMicrotask(() => {
      const isDark = document.documentElement.classList.contains('dark')
      setTheme(isDark ? 'dark' : 'light')
    })
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // localStorage를 사용할 수 없는 환경에서는 조용히 무시합니다.
    }
    // 다크 모드에서는 같은 배경색이 더 어두워지고 글자색도 달라지므로 배경을 다시 계산한다.
    window.scBackground?.refresh()
  }

  // 오른쪽 위 작은 원형 버튼: 다크 모드일 땐 해(라이트로), 라이트 모드일 땐 달(다크로)
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
      className="glass flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full text-lg transition-transform duration-150 [-webkit-tap-highlight-color:transparent] active:scale-90"
    >
      {theme === null ? ' ' : theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}
