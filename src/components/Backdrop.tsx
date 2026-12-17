'use client'

import { useEffect } from 'react'
import { useHomeSettings } from '@/lib/homeSettings'

const CHECK_INTERVAL_MS = 60 * 1000

// 화면 전체 배경: 은은한 그라데이션 + 아주 흐린 빛 번짐 3개(CSS만 사용, 이미지 없음).
// 색(--c1~3, --o1~3)은 첫 화면 전에 background.ts 의 스크립트가 <html> 에 넣어 두고,
// 여기서는 설정/시간이 바뀔 때 그 스크립트를 다시 불러 색을 갱신한다(바뀔 때 1.6초 동안 부드럽게 섞임).
export default function Backdrop() {
  const [settings] = useHomeSettings()

  // 첫 화면이 그려진 뒤부터 색 전환(1.6초 페이드)을 켠다.
  useEffect(() => {
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => document.documentElement.classList.remove('bg-init'))
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [])

  // 고른 배경이 바뀌었을 때 (다른 탭에서 바꾼 경우 포함)
  useEffect(() => {
    window.scBackground?.refresh()
  }, [settings.background])

  // "자동"은 시간대에 따라 바뀌어야 하므로 1분마다, 그리고 앱으로 돌아왔을 때 확인한다.
  useEffect(() => {
    const refresh = () => window.scBackground?.refresh()
    const interval = setInterval(refresh, CHECK_INTERVAL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: 'linear-gradient(160deg, var(--c1) 0%, var(--c2) 52%, var(--c3) 100%)' }}
    >
      <div
        className="absolute -left-24 -top-20 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'var(--o1)' }}
      />
      <div
        className="absolute -right-28 top-1/3 h-96 w-96 rounded-full blur-3xl"
        style={{ background: 'var(--o2)' }}
      />
      <div
        className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'var(--o3)' }}
      />
    </div>
  )
}
